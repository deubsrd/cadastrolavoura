-- Pedido de camisa por link público (sem login): cada linha = 1 camisa, com o nome de quem vai usar.

CREATE TABLE IF NOT EXISTS public.camisa_pedidos_publicos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  rodada_id UUID NOT NULL REFERENCES public.camisa_rodadas(id) ON DELETE RESTRICT,
  unidade_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  lote_id UUID NOT NULL,
  nome TEXT NOT NULL CHECK (char_length(trim(nome)) BETWEEN 2 AND 80),
  genero TEXT NOT NULL CHECK (genero IN ('masculino', 'feminino')),
  tamanho TEXT NOT NULL CHECK (tamanho IN ('PP', 'P', 'M', 'G', 'GG', 'XG')),
  pago BOOLEAN NOT NULL DEFAULT false,
  pago_em TIMESTAMPTZ,
  atendido BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS camisa_pedidos_publicos_rodada_idx ON public.camisa_pedidos_publicos (rodada_id, unidade_id);

ALTER TABLE public.camisa_pedidos_publicos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin ve pedidos publicos de camisa"
  ON public.camisa_pedidos_publicos FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin atualiza pedidos publicos de camisa"
  ON public.camisa_pedidos_publicos FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin exclui pedidos publicos de camisa"
  ON public.camisa_pedidos_publicos FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

GRANT SELECT, UPDATE, DELETE ON public.camisa_pedidos_publicos TO authenticated;

-- Visitante (anon) pode ver a rodada aberta (preço e tamanhos), nada mais
CREATE POLICY "Anon ve rodada aberta de camisa"
  ON public.camisa_rodadas FOR SELECT TO anon USING (status = 'aberta');
GRANT SELECT ON public.camisa_rodadas TO anon;

-- Único caminho de escrita para o visitante: valida tudo e insere o lote
CREATE OR REPLACE FUNCTION public.criar_pedido_camisa_publico(p_unidade_id UUID, p_itens JSONB)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rodada public.camisa_rodadas%ROWTYPE;
  v_lote UUID := gen_random_uuid();
  v_item JSONB;
  v_total INT;
BEGIN
  SELECT * INTO v_rodada FROM public.camisa_rodadas WHERE status = 'aberta' ORDER BY numero DESC LIMIT 1;
  IF NOT FOUND THEN RAISE EXCEPTION 'Os pedidos de camisa estão encerrados.'; END IF;

  IF NOT EXISTS (SELECT 1 FROM public.unidades WHERE id = p_unidade_id AND ativo = true) THEN
    RAISE EXCEPTION 'Unidade inválida.';
  END IF;

  IF jsonb_typeof(p_itens) <> 'array' THEN RAISE EXCEPTION 'Pedido inválido.'; END IF;
  v_total := jsonb_array_length(p_itens);
  IF v_total < 1 OR v_total > 60 THEN RAISE EXCEPTION 'Informe de 1 a 60 camisas por pedido.'; END IF;

  FOR v_item IN SELECT * FROM jsonb_array_elements(p_itens) LOOP
    IF (v_item->>'tamanho') = ANY (v_rodada.tamanhos_indisponiveis) THEN
      RAISE EXCEPTION 'Tamanho % indisponível neste pedido.', v_item->>'tamanho';
    END IF;
    INSERT INTO public.camisa_pedidos_publicos (rodada_id, unidade_id, lote_id, nome, genero, tamanho)
    VALUES (v_rodada.id, p_unidade_id, v_lote, trim(v_item->>'nome'), v_item->>'genero', v_item->>'tamanho');
  END LOOP;

  RETURN v_total;
END;
$$;

REVOKE ALL ON FUNCTION public.criar_pedido_camisa_publico(UUID, JSONB) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.criar_pedido_camisa_publico(UUID, JSONB) TO anon, authenticated;

NOTIFY pgrst, 'reload schema';
