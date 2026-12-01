-- Rodadas de pedido de camisa + controle de pagamento por pedido (franquia).
-- Rodada 1: encerrada, tudo entregue (R$ 65). Rodada 2: aberta, R$ 87, sem tamanho GG.

CREATE TABLE IF NOT EXISTS public.camisa_rodadas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  numero INT NOT NULL UNIQUE,
  preco_unitario NUMERIC(10,2) NOT NULL,
  tamanhos_indisponiveis TEXT[] NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'aberta' CHECK (status IN ('aberta', 'encerrada')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.camisa_rodadas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Autenticados veem rodadas de camisa"
  ON public.camisa_rodadas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin gerencia rodadas de camisa"
  ON public.camisa_rodadas FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

GRANT SELECT ON public.camisa_rodadas TO authenticated;
GRANT INSERT, UPDATE ON public.camisa_rodadas TO authenticated;

INSERT INTO public.camisa_rodadas (numero, preco_unitario, tamanhos_indisponiveis, status)
VALUES (1, 65, '{}', 'encerrada'), (2, 87, '{GG}', 'aberta')
ON CONFLICT (numero) DO NOTHING;

ALTER TABLE public.camisa_pedidos
  ADD COLUMN IF NOT EXISTS rodada_id UUID REFERENCES public.camisa_rodadas(id) ON DELETE RESTRICT,
  ADD COLUMN IF NOT EXISTS pago BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pago_em TIMESTAMPTZ;

-- Pedidos existentes pertencem à rodada 1 e já foram entregues
UPDATE public.camisa_pedidos
SET rodada_id = (SELECT id FROM public.camisa_rodadas WHERE numero = 1),
    status = 'atendido'
WHERE rodada_id IS NULL;

ALTER TABLE public.camisa_pedidos ALTER COLUMN rodada_id SET NOT NULL;

-- Franqueado só cria pedido em rodada aberta
DROP POLICY IF EXISTS "Franqueado cria pedidos de camisa" ON public.camisa_pedidos;
CREATE POLICY "Franqueado cria pedidos de camisa"
  ON public.camisa_pedidos FOR INSERT TO authenticated
  WITH CHECK (
    socio_id IN (SELECT id FROM public.socios WHERE user_id = auth.uid())
    AND rodada_id IN (SELECT id FROM public.camisa_rodadas WHERE status = 'aberta')
    AND pago = false
  );

NOTIFY pgrst, 'reload schema';
