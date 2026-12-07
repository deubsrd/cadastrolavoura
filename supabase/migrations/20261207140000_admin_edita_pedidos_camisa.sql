-- Admin pode editar/excluir/adicionar camisas nos pedidos (link público e pedidos de sócios).

-- Pedidos pelo link: admin adiciona camisa (editar e excluir já existiam)
DROP POLICY IF EXISTS "Admin cria pedidos publicos de camisa" ON public.camisa_pedidos_publicos;
CREATE POLICY "Admin cria pedidos publicos de camisa"
  ON public.camisa_pedidos_publicos FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));
GRANT INSERT ON public.camisa_pedidos_publicos TO authenticated;

-- Itens dos pedidos de sócios: admin insere, edita e exclui
DROP POLICY IF EXISTS "Admin cria itens de pedido de camisa" ON public.camisa_pedido_itens;
CREATE POLICY "Admin cria itens de pedido de camisa"
  ON public.camisa_pedido_itens FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admin atualiza itens de pedido de camisa" ON public.camisa_pedido_itens;
CREATE POLICY "Admin atualiza itens de pedido de camisa"
  ON public.camisa_pedido_itens FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admin exclui itens de pedido de camisa" ON public.camisa_pedido_itens;
CREATE POLICY "Admin exclui itens de pedido de camisa"
  ON public.camisa_pedido_itens FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

GRANT UPDATE, DELETE ON public.camisa_pedido_itens TO authenticated;

NOTIFY pgrst, 'reload schema';
