-- Multifranqueado: um sócio pode ser dono de mais de uma unidade.
--
-- socios.unidade_id continua sendo a unidade ATIVA do sócio (a que ele está
-- vendo no app). Todas as regras de acesso (get_my_unidade_id) seguem iguais.
-- A tabela socio_unidades guarda TODAS as unidades do sócio; trocar de
-- unidade no app só muda qual delas está ativa.

CREATE TABLE IF NOT EXISTS public.socio_unidades (
  socio_id   UUID NOT NULL REFERENCES public.socios(id) ON DELETE CASCADE,
  unidade_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (socio_id, unidade_id)
);
CREATE INDEX IF NOT EXISTS idx_socio_unidades_unidade ON public.socio_unidades(unidade_id);

ALTER TABLE public.socio_unidades ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS socio_unidades_admin ON public.socio_unidades;
CREATE POLICY socio_unidades_admin ON public.socio_unidades
  FOR SELECT TO authenticated
  USING (public.sou_admin());

DROP POLICY IF EXISTS socio_unidades_proprio ON public.socio_unidades;
CREATE POLICY socio_unidades_proprio ON public.socio_unidades
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.socios s WHERE s.id = socio_id AND s.user_id = auth.uid()));

-- Alterações só pelas funções abaixo.
REVOKE INSERT, UPDATE, DELETE ON public.socio_unidades FROM anon, authenticated;
GRANT SELECT ON public.socio_unidades TO authenticated;

-- Vínculos atuais.
INSERT INTO public.socio_unidades (socio_id, unidade_id)
SELECT id, unidade_id FROM public.socios WHERE unidade_id IS NOT NULL
ON CONFLICT DO NOTHING;

-- Sempre que um sócio entra numa unidade (cadastro ou troca), o vínculo existe.
CREATE OR REPLACE FUNCTION public.tg_socio_vinculo_unidade()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.unidade_id IS NOT NULL THEN
    INSERT INTO public.socio_unidades (socio_id, unidade_id)
    VALUES (NEW.id, NEW.unidade_id)
    ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.tg_socio_vinculo_unidade() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS socios_vinculo_unidade ON public.socios;
CREATE TRIGGER socios_vinculo_unidade
  AFTER INSERT OR UPDATE OF unidade_id ON public.socios
  FOR EACH ROW EXECUTE FUNCTION public.tg_socio_vinculo_unidade();

-- ===== Franqueadora =====

-- Adiciona mais uma unidade ao sócio (multifranqueado).
CREATE OR REPLACE FUNCTION public.socio_adicionar_unidade(p_socio UUID, p_unidade UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_numero TEXT;
BEGIN
  IF NOT public.sou_admin() THEN RAISE EXCEPTION 'Apenas a franqueadora pode fazer isso.'; END IF;
  SELECT numero INTO v_numero FROM public.unidades WHERE id = p_unidade;
  IF v_numero IS NULL THEN RAISE EXCEPTION 'Unidade não encontrada.'; END IF;

  INSERT INTO public.socio_unidades (socio_id, unidade_id)
  VALUES (p_socio, p_unidade) ON CONFLICT DO NOTHING;

  -- Sócio sem unidade ativa passa a usar esta.
  UPDATE public.socios SET unidade_id = p_unidade, numero_unidade = v_numero
  WHERE id = p_socio AND unidade_id IS NULL;
END;
$$;

-- Tira o sócio da unidade de origem e coloca na de destino.
CREATE OR REPLACE FUNCTION public.socio_transferir_unidade(p_socio UUID, p_de UUID, p_para UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_numero TEXT;
BEGIN
  IF NOT public.sou_admin() THEN RAISE EXCEPTION 'Apenas a franqueadora pode fazer isso.'; END IF;
  SELECT numero INTO v_numero FROM public.unidades WHERE id = p_para;
  IF v_numero IS NULL THEN RAISE EXCEPTION 'Unidade de destino não encontrada.'; END IF;

  DELETE FROM public.socio_unidades WHERE socio_id = p_socio AND unidade_id = p_de;
  INSERT INTO public.socio_unidades (socio_id, unidade_id)
  VALUES (p_socio, p_para) ON CONFLICT DO NOTHING;

  UPDATE public.socios SET unidade_id = p_para, numero_unidade = v_numero
  WHERE id = p_socio AND (unidade_id = p_de OR unidade_id IS NULL);
END;
$$;

-- Tira uma unidade do sócio (não deixa ele sem nenhuma).
CREATE OR REPLACE FUNCTION public.socio_remover_unidade(p_socio UUID, p_unidade UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_outra UUID; v_numero TEXT;
BEGIN
  IF NOT public.sou_admin() THEN RAISE EXCEPTION 'Apenas a franqueadora pode fazer isso.'; END IF;

  SELECT su.unidade_id, u.numero INTO v_outra, v_numero
  FROM public.socio_unidades su JOIN public.unidades u ON u.id = su.unidade_id
  WHERE su.socio_id = p_socio AND su.unidade_id <> p_unidade
  ORDER BY u.numero LIMIT 1;
  IF v_outra IS NULL THEN
    RAISE EXCEPTION 'Esta é a única unidade do sócio. Use Transferir.';
  END IF;

  DELETE FROM public.socio_unidades WHERE socio_id = p_socio AND unidade_id = p_unidade;
  UPDATE public.socios SET unidade_id = v_outra, numero_unidade = v_numero
  WHERE id = p_socio AND unidade_id = p_unidade;
END;
$$;

-- ===== Franqueado =====

-- Unidades do sócio logado (para o seletor no app).
CREATE OR REPLACE FUNCTION public.minhas_unidades()
RETURNS TABLE (id UUID, numero TEXT, nome TEXT, codigo TEXT, ativa BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT u.id, u.numero, u.nome, u.codigo, (u.id = s.unidade_id) AS ativa
  FROM public.socios s
  JOIN public.socio_unidades su ON su.socio_id = s.id
  JOIN public.unidades u ON u.id = su.unidade_id
  WHERE s.user_id = auth.uid()
  ORDER BY u.numero;
$$;

-- Troca a unidade que o franqueado está vendo no app.
CREATE OR REPLACE FUNCTION public.trocar_minha_unidade(p_unidade UUID)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_numero TEXT;
BEGIN
  SELECT u.numero INTO v_numero
  FROM public.socios s
  JOIN public.socio_unidades su ON su.socio_id = s.id AND su.unidade_id = p_unidade
  JOIN public.unidades u ON u.id = su.unidade_id
  WHERE s.user_id = auth.uid()
  LIMIT 1;
  IF v_numero IS NULL THEN RAISE EXCEPTION 'Você não tem acesso a esta unidade.'; END IF;

  UPDATE public.socios SET unidade_id = p_unidade, numero_unidade = v_numero
  WHERE user_id = auth.uid();
END;
$$;

REVOKE ALL ON FUNCTION public.socio_adicionar_unidade(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.socio_transferir_unidade(UUID, UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.socio_remover_unidade(UUID, UUID) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.minhas_unidades() FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.trocar_minha_unidade(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.socio_adicionar_unidade(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.socio_transferir_unidade(UUID, UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.socio_remover_unidade(UUID, UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION public.minhas_unidades() TO authenticated;
GRANT EXECUTE ON FUNCTION public.trocar_minha_unidade(UUID) TO authenticated;

NOTIFY pgrst, 'reload schema';
