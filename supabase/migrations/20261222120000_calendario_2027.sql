-- Calendário de Marketing 2027 (aba Marketing do franqueado).
-- Os preços da unidade entram nas artes e legendas do calendário
-- (ex.: "Terça da Promo R$ 13,90"), então ficam junto dos demais
-- dados públicos da unidade em unidade_link.

ALTER TABLE public.unidade_link
  ADD COLUMN IF NOT EXISTS preco_ciclo TEXT,
  ADD COLUMN IF NOT EXISTS preco_terca TEXT;

NOTIFY pgrst, 'reload schema';
