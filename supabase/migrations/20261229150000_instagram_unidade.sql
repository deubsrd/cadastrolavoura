-- Postar e programar posts do Calendário 2027 direto no Instagram da unidade.
--
-- Reaproveita a fila do Lavoura Turbo: o franqueado conecta o Instagram da unidade
-- (vira uma linha em turbo_contas com unidade_id) e os posts entram em turbo_posts
-- como "aprovado" com o horário escolhido. O robô do Turbo (cron a cada minuto no
-- worker do site) publica na hora certa.
-- As imagens ficam no bucket turbo-midias, em midias/franquia/<unidade_id>/...,
-- servidas pelo worker em https://lavanderialavoura.com.br/gravador/m/... (de onde a Meta baixa).

ALTER TABLE public.turbo_contas
  ADD COLUMN IF NOT EXISTS unidade_id UUID REFERENCES public.unidades(id) ON DELETE SET NULL;
CREATE UNIQUE INDEX IF NOT EXISTS turbo_contas_unidade_unica
  ON public.turbo_contas (unidade_id) WHERE unidade_id IS NOT NULL;

-- Quem pode mexer no Instagram da unidade: o sócio dela ou a franqueadora.
CREATE OR REPLACE FUNCTION public.pode_instagram_unidade(p_unidade UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p_unidade IS NOT NULL AND (p_unidade = public.get_my_unidade_id() OR public.sou_admin());
$$;

-- Instagram conectado à unidade (sem token).
CREATE OR REPLACE FUNCTION public.instagram_da_unidade(p_unidade UUID)
RETURNS TABLE (conta_id UUID, username TEXT, foto_url TEXT, conectado_em TIMESTAMPTZ)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.id, c.username, c.foto_url, c.conectado_em
  FROM public.turbo_contas c
  WHERE c.unidade_id = p_unidade AND public.pode_instagram_unidade(p_unidade)
  LIMIT 1;
$$;

-- Coloca um post na fila do Turbo. p_quando NULL = postar agora.
CREATE OR REPLACE FUNCTION public.programar_post_unidade(
  p_unidade UUID,
  p_tipo TEXT,
  p_legenda TEXT,
  p_quando TIMESTAMPTZ,
  p_urls TEXT[],
  p_titulo TEXT DEFAULT NULL
) RETURNS UUID
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  v_conta UUID;
  v_post UUID;
  v_prefixo TEXT := 'https://lavanderialavoura.com.br/gravador/m/midias/franquia/' || p_unidade::text || '/';
  i INT;
BEGIN
  IF NOT public.pode_instagram_unidade(p_unidade) THEN
    RAISE EXCEPTION 'Você não tem acesso a esta unidade.';
  END IF;
  IF p_tipo NOT IN ('imagem', 'carrossel') THEN RAISE EXCEPTION 'Tipo de post inválido.'; END IF;
  IF p_urls IS NULL OR array_length(p_urls, 1) IS NULL THEN RAISE EXCEPTION 'Sem imagens para postar.'; END IF;
  IF p_tipo = 'imagem' AND array_length(p_urls, 1) <> 1 THEN RAISE EXCEPTION 'Post de imagem leva uma imagem só.'; END IF;
  IF p_tipo = 'carrossel' AND array_length(p_urls, 1) NOT BETWEEN 2 AND 10 THEN
    RAISE EXCEPTION 'Carrossel leva de 2 a 10 imagens.';
  END IF;
  FOR i IN 1 .. array_length(p_urls, 1) LOOP
    IF left(p_urls[i], length(v_prefixo)) <> v_prefixo THEN RAISE EXCEPTION 'Imagem fora da pasta da unidade.'; END IF;
  END LOOP;
  IF p_quando IS NOT NULL AND p_quando < now() - interval '5 minutes' THEN
    RAISE EXCEPTION 'Escolha um horário daqui para frente.';
  END IF;

  SELECT id INTO v_conta FROM public.turbo_contas WHERE unidade_id = p_unidade;
  IF v_conta IS NULL THEN RAISE EXCEPTION 'Conecte o Instagram da unidade primeiro.'; END IF;

  INSERT INTO public.turbo_posts (conta_id, tipo, titulo, legenda, agendado_para, status, criado_por)
  VALUES (v_conta, p_tipo, left(p_titulo, 200), coalesce(p_legenda, ''), coalesce(p_quando, now()), 'aprovado',
          'franquia:' || coalesce(auth.uid()::text, '?'))
  RETURNING id INTO v_post;

  INSERT INTO public.turbo_post_midias (post_id, ordem, tipo, url)
  SELECT v_post, n - 1, 'imagem', u FROM unnest(p_urls) WITH ORDINALITY AS t(u, n);

  RETURN v_post;
END;
$$;

-- Posts da unidade (programados, publicados e com erro), para a aba Histórico.
CREATE OR REPLACE FUNCTION public.posts_instagram_unidade(p_unidade UUID)
RETURNS TABLE (id UUID, tipo TEXT, titulo TEXT, legenda TEXT, agendado_para TIMESTAMPTZ, status TEXT,
               permalink TEXT, erro TEXT, publicado_em TIMESTAMPTZ, capa TEXT, imagens INT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT p.id, p.tipo, p.titulo, p.legenda, p.agendado_para, p.status, p.permalink, p.erro, p.publicado_em,
         (SELECT m.url FROM public.turbo_post_midias m WHERE m.post_id = p.id ORDER BY m.ordem LIMIT 1),
         (SELECT count(*)::int FROM public.turbo_post_midias m WHERE m.post_id = p.id)
  FROM public.turbo_posts p
  JOIN public.turbo_contas c ON c.id = p.conta_id
  WHERE c.unidade_id = p_unidade AND public.pode_instagram_unidade(p_unidade)
  ORDER BY coalesce(p.agendado_para, p.criado_em) DESC
  LIMIT 200;
$$;

-- Cancela um post que ainda não foi publicado.
CREATE OR REPLACE FUNCTION public.cancelar_post_unidade(p_post UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_unidade UUID; v_status TEXT;
BEGIN
  SELECT c.unidade_id, p.status INTO v_unidade, v_status
  FROM public.turbo_posts p JOIN public.turbo_contas c ON c.id = p.conta_id WHERE p.id = p_post;
  IF v_unidade IS NULL OR NOT public.pode_instagram_unidade(v_unidade) THEN
    RAISE EXCEPTION 'Post não encontrado.';
  END IF;
  IF v_status NOT IN ('aprovado', 'rascunho', 'erro') THEN
    RAISE EXCEPTION 'Este post já está sendo publicado ou já foi publicado.';
  END IF;
  DELETE FROM public.turbo_posts WHERE id = p_post;
END;
$$;

-- Desliga o Instagram da unidade (o token sai junto, pela chave estrangeira).
CREATE OR REPLACE FUNCTION public.desconectar_instagram_unidade(p_unidade UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.pode_instagram_unidade(p_unidade) THEN RAISE EXCEPTION 'Você não tem acesso a esta unidade.'; END IF;
  DELETE FROM public.turbo_contas WHERE unidade_id = p_unidade;
END;
$$;

REVOKE ALL ON FUNCTION public.pode_instagram_unidade(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.instagram_da_unidade(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.programar_post_unidade(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT[], TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.posts_instagram_unidade(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.cancelar_post_unidade(UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.desconectar_instagram_unidade(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_instagram_unidade(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.instagram_da_unidade(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.programar_post_unidade(UUID, TEXT, TEXT, TIMESTAMPTZ, TEXT[], TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.posts_instagram_unidade(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.cancelar_post_unidade(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.desconectar_instagram_unidade(UUID) TO authenticated;

-- O franqueado envia as imagens para a pasta da unidade no bucket do Turbo.
DROP POLICY IF EXISTS "Unidade envia imagens para postar" ON storage.objects;
CREATE POLICY "Unidade envia imagens para postar" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'turbo-midias'
              AND (storage.foldername(name))[1] = 'midias'
              AND (storage.foldername(name))[2] = 'franquia'
              AND public.pode_instagram_unidade(((storage.foldername(name))[3])::uuid));

NOTIFY pgrst, 'reload schema';
