-- Story no Calendário 2027: aceita a peça "story" no histórico e o tipo "story" na fila do Turbo.
ALTER TABLE public.calendario_posts DROP CONSTRAINT IF EXISTS calendario_posts_peca_check;
ALTER TABLE public.calendario_posts
  ADD CONSTRAINT calendario_posts_peca_check CHECK (peca IN ('carrossel', 'post1', 'post2', 'story'));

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
  IF p_tipo NOT IN ('imagem', 'carrossel', 'story') THEN RAISE EXCEPTION 'Tipo de post inválido.'; END IF;
  IF p_urls IS NULL OR array_length(p_urls, 1) IS NULL THEN RAISE EXCEPTION 'Sem imagens para postar.'; END IF;
  IF p_tipo IN ('imagem', 'story') AND array_length(p_urls, 1) <> 1 THEN RAISE EXCEPTION 'Esse post leva uma imagem só.'; END IF;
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
