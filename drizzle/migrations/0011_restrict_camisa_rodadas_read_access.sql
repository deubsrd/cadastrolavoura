DROP POLICY IF EXISTS "Autenticados veem rodadas de camisa" ON public.camisa_rodadas;
CREATE POLICY "Socios vinculados veem rodadas de camisa"
  ON public.camisa_rodadas FOR SELECT TO authenticated
  USING (public.get_my_unidade_id() IS NOT NULL);
