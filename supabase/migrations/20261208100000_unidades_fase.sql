-- Fase da unidade: em implantação, em obra ou ativa (operando).
ALTER TABLE public.unidades
  ADD COLUMN IF NOT EXISTS fase TEXT NOT NULL DEFAULT 'implantacao';

ALTER TABLE public.unidades DROP CONSTRAINT IF EXISTS unidades_fase_check;
ALTER TABLE public.unidades
  ADD CONSTRAINT unidades_fase_check CHECK (fase IN ('implantacao', 'obra', 'ativa'));

NOTIFY pgrst, 'reload schema';
