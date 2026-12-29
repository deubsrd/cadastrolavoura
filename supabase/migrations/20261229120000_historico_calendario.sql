-- Histórico do Marketing: guarda as artes que o franqueado salvou no Calendário 2027.
-- Cada arte salva vira uma linha aqui e um PNG no bucket marketing-posts,
-- na pasta da unidade (unidade/<unidade_id>/...), visível para todos os sócios dela.

CREATE TABLE IF NOT EXISTS public.calendario_posts (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade_id  UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  data_post   DATE NOT NULL,
  peca        TEXT NOT NULL CHECK (peca IN ('carrossel', 'post1', 'post2')),
  versao      TEXT NOT NULL CHECK (versao IN ('A', 'B')),
  slide       SMALLINT NOT NULL DEFAULT 0,
  titulo      TEXT,
  legenda     TEXT,
  image_path  TEXT NOT NULL,
  criado_por  UUID DEFAULT auth.uid(),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (unidade_id, data_post, peca, versao, slide)
);
CREATE INDEX IF NOT EXISTS idx_calendario_posts_unidade ON public.calendario_posts (unidade_id, data_post DESC);

ALTER TABLE public.calendario_posts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS calendario_posts_ler ON public.calendario_posts;
CREATE POLICY calendario_posts_ler ON public.calendario_posts FOR SELECT TO authenticated
  USING (unidade_id = public.get_my_unidade_id() OR public.sou_admin());

DROP POLICY IF EXISTS calendario_posts_criar ON public.calendario_posts;
CREATE POLICY calendario_posts_criar ON public.calendario_posts FOR INSERT TO authenticated
  WITH CHECK (unidade_id = public.get_my_unidade_id() OR public.sou_admin());

DROP POLICY IF EXISTS calendario_posts_atualizar ON public.calendario_posts;
CREATE POLICY calendario_posts_atualizar ON public.calendario_posts FOR UPDATE TO authenticated
  USING (unidade_id = public.get_my_unidade_id() OR public.sou_admin())
  WITH CHECK (unidade_id = public.get_my_unidade_id() OR public.sou_admin());

DROP POLICY IF EXISTS calendario_posts_apagar ON public.calendario_posts;
CREATE POLICY calendario_posts_apagar ON public.calendario_posts FOR DELETE TO authenticated
  USING (unidade_id = public.get_my_unidade_id() OR public.sou_admin());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.calendario_posts TO authenticated;

-- PNGs na pasta da unidade dentro do bucket marketing-posts.
DROP POLICY IF EXISTS "Unidade le artes do calendario" ON storage.objects;
CREATE POLICY "Unidade le artes do calendario" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'marketing-posts' AND (storage.foldername(name))[1] = 'unidade'
         AND ((storage.foldername(name))[2] = public.get_my_unidade_id()::text OR public.sou_admin()));

DROP POLICY IF EXISTS "Unidade envia artes do calendario" ON storage.objects;
CREATE POLICY "Unidade envia artes do calendario" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'marketing-posts' AND (storage.foldername(name))[1] = 'unidade'
              AND ((storage.foldername(name))[2] = public.get_my_unidade_id()::text OR public.sou_admin()));

DROP POLICY IF EXISTS "Unidade atualiza artes do calendario" ON storage.objects;
CREATE POLICY "Unidade atualiza artes do calendario" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'marketing-posts' AND (storage.foldername(name))[1] = 'unidade'
         AND ((storage.foldername(name))[2] = public.get_my_unidade_id()::text OR public.sou_admin()))
  WITH CHECK (bucket_id = 'marketing-posts' AND (storage.foldername(name))[1] = 'unidade'
              AND ((storage.foldername(name))[2] = public.get_my_unidade_id()::text OR public.sou_admin()));

DROP POLICY IF EXISTS "Unidade apaga artes do calendario" ON storage.objects;
CREATE POLICY "Unidade apaga artes do calendario" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'marketing-posts' AND (storage.foldername(name))[1] = 'unidade'
         AND ((storage.foldername(name))[2] = public.get_my_unidade_id()::text OR public.sou_admin()));

NOTIFY pgrst, 'reload schema';
