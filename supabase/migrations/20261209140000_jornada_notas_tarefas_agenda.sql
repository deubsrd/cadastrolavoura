-- ============================================================
-- Jornada no estilo do CRM: anotações e tarefas por unidade, e uma
-- agenda única que junta as atividades do CRM com as tarefas e os
-- prazos de missões da jornada (para a franqueadora).
-- Aditivo e idempotente.
-- ============================================================

-- Quem trabalha na jornada: admin do sistema ou usuário do CRM (atendente ativo)
CREATE OR REPLACE FUNCTION public.pode_jornada()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(), 'admin'::app_role)
      OR EXISTS (SELECT 1 FROM attendants a WHERE a.user_id = auth.uid() AND a.active);
$$;
GRANT EXECUTE ON FUNCTION public.pode_jornada() TO authenticated;

-- ---------- Anotações da unidade ----------
CREATE TABLE IF NOT EXISTS public.unidade_notas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  corpo TEXT NOT NULL CHECK (length(trim(corpo)) > 0),
  autor_id UUID DEFAULT auth.uid(),
  autor_nome TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_unidade_notas ON public.unidade_notas (unidade_id, created_at DESC);
ALTER TABLE public.unidade_notas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Equipe lê notas" ON public.unidade_notas;
CREATE POLICY "Equipe lê notas" ON public.unidade_notas FOR SELECT TO authenticated USING (public.pode_jornada());
DROP POLICY IF EXISTS "Equipe cria notas" ON public.unidade_notas;
CREATE POLICY "Equipe cria notas" ON public.unidade_notas FOR INSERT TO authenticated WITH CHECK (public.pode_jornada());
DROP POLICY IF EXISTS "Autor ou admin edita notas" ON public.unidade_notas;
CREATE POLICY "Autor ou admin edita notas" ON public.unidade_notas FOR UPDATE TO authenticated
  USING (public.pode_jornada() AND (autor_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role)));
DROP POLICY IF EXISTS "Autor ou admin apaga notas" ON public.unidade_notas;
CREATE POLICY "Autor ou admin apaga notas" ON public.unidade_notas FOR DELETE TO authenticated
  USING (public.pode_jornada() AND (autor_id = auth.uid() OR public.has_role(auth.uid(), 'admin'::app_role)));
GRANT SELECT, INSERT, UPDATE, DELETE ON public.unidade_notas TO authenticated;
GRANT ALL ON public.unidade_notas TO service_role;

-- Nome de quem escreveu (atendente do CRM ou e-mail)
CREATE OR REPLACE FUNCTION public.unidade_nota_autor()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.autor_id := coalesce(NEW.autor_id, auth.uid());
  NEW.autor_nome := coalesce(
    (SELECT a.name FROM attendants a WHERE a.user_id = NEW.autor_id LIMIT 1),
    (SELECT s.nome_completo FROM socios s WHERE s.user_id = NEW.autor_id LIMIT 1),
    (SELECT split_part(u.email, '@', 1) FROM auth.users u WHERE u.id = NEW.autor_id),
    'Franqueadora');
  NEW.updated_at := now();
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_unidade_nota_autor ON public.unidade_notas;
CREATE TRIGGER trg_unidade_nota_autor BEFORE INSERT ON public.unidade_notas
  FOR EACH ROW EXECUTE FUNCTION public.unidade_nota_autor();

-- ---------- Tarefas da unidade (entram na agenda) ----------
CREATE TABLE IF NOT EXISTS public.unidade_tarefas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  titulo TEXT NOT NULL CHECK (length(trim(titulo)) > 0),
  descricao TEXT,
  vence_em TIMESTAMPTZ NOT NULL,
  dia_inteiro BOOLEAN NOT NULL DEFAULT false,
  attendant_id UUID REFERENCES public.attendants(id) ON DELETE SET NULL,
  concluida_em TIMESTAMPTZ,
  criado_por UUID DEFAULT auth.uid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_unidade_tarefas_unidade ON public.unidade_tarefas (unidade_id, vence_em);
CREATE INDEX IF NOT EXISTS idx_unidade_tarefas_abertas ON public.unidade_tarefas (vence_em) WHERE concluida_em IS NULL;
ALTER TABLE public.unidade_tarefas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Equipe gerencia tarefas" ON public.unidade_tarefas;
CREATE POLICY "Equipe gerencia tarefas" ON public.unidade_tarefas FOR ALL TO authenticated
  USING (public.pode_jornada()) WITH CHECK (public.pode_jornada());
GRANT SELECT, INSERT, UPDATE, DELETE ON public.unidade_tarefas TO authenticated;
GRANT ALL ON public.unidade_tarefas TO service_role;

-- Pessoas da equipe (atendentes do CRM) para escolher o responsável
CREATE OR REPLACE FUNCTION public.equipe_jornada()
RETURNS TABLE (id UUID, name TEXT) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id, a.name FROM attendants a WHERE a.active AND public.pode_jornada() ORDER BY a.name;
$$;
GRANT EXECUTE ON FUNCTION public.equipe_jornada() TO authenticated;

-- ---------- Agenda: itens da jornada (usada pelo CRM e pelo sistema) ----------
-- tipo 'tarefa' = tarefa criada na unidade
-- tipo 'missao' = prazo do fim da etapa atual para missões da franqueadora ainda abertas
CREATE OR REPLACE FUNCTION public.agenda_jornada(p_de TIMESTAMPTZ, p_ate TIMESTAMPTZ)
RETURNS TABLE (
  id TEXT, tipo TEXT, titulo TEXT, descricao TEXT, inicio TIMESTAMPTZ, fim TIMESTAMPTZ, dia_inteiro BOOLEAN,
  attendant_id UUID, feito BOOLEAN, unidade_id UUID, unidade_codigo TEXT, etapa INTEGER
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT t.id::text, 'tarefa', t.titulo, t.descricao, t.vence_em,
         CASE WHEN t.dia_inteiro THEN t.vence_em + interval '23 hours 59 minutes' ELSE t.vence_em + interval '30 minutes' END,
         t.dia_inteiro, t.attendant_id, t.concluida_em IS NOT NULL, u.id, u.codigo, u.etapa_atual
  FROM unidade_tarefas t JOIN unidades u ON u.id = t.unidade_id
  WHERE public.pode_jornada() AND t.vence_em BETWEEN p_de AND p_ate
  UNION ALL
  SELECT 'missao-' || u.id || '-' || s.id, 'missao', s.texto,
         'Missão da franqueadora · etapa ' || e.numero || ' (' || e.nome || ')',
         prazo.dia, prazo.dia + interval '23 hours 59 minutes', true, NULL::uuid, false, u.id, u.codigo, u.etapa_atual
  FROM unidades u
  JOIN jornada_etapas e ON e.numero = u.etapa_atual
  JOIN jornada_subitens s ON s.etapa_id = e.id AND s.responsavel = 'franqueadora' AND s.automatica IS NULL
  LEFT JOIN jornada_progresso p ON p.unidade_id = u.id AND p.subitem_id = s.id
  CROSS JOIN LATERAL (SELECT (date_trunc('day', u.etapa_desde AT TIME ZONE 'America/Manaus') + make_interval(days => e.prazo_dias)) AT TIME ZONE 'America/Manaus' AS dia) prazo
  WHERE public.pode_jornada() AND u.ativo AND u.etapa_atual <= 7 AND coalesce(p.concluido, false) = false
    AND prazo.dia BETWEEN p_de AND p_ate;
$$;
GRANT EXECUTE ON FUNCTION public.agenda_jornada(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;

-- ---------- Agenda: itens do CRM (para o sistema, onde o admin não é atendente) ----------
CREATE OR REPLACE FUNCTION public.agenda_crm(p_de TIMESTAMPTZ, p_ate TIMESTAMPTZ)
RETURNS TABLE (
  id TEXT, tipo TEXT, titulo TEXT, descricao TEXT, inicio TIMESTAMPTZ, fim TIMESTAMPTZ, dia_inteiro BOOLEAN,
  attendant_id UUID, feito BOOLEAN, lead_id UUID, lead_nome TEXT, tipo_nome TEXT
) LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT a.id::text, 'atividade', a.title, a.description, a.due_at, a.due_at + interval '30 minutes', false,
         a.attendant_id, a.done_at IS NOT NULL, l.id, l.name, ty.name
  FROM activities a
  LEFT JOIN leads l ON l.id = a.lead_id
  LEFT JOIN activity_types ty ON ty.id = a.type_id
  WHERE public.pode_jornada() AND a.due_at BETWEEN p_de AND p_ate
  UNION ALL
  SELECT ev.id::text, 'evento', ev.titulo, ev.descricao, ev.inicio, ev.fim, ev.dia_inteiro,
         ev.attendant_id, false, NULL::uuid, NULL::text, NULL::text
  FROM agenda_eventos ev
  WHERE public.pode_jornada() AND ev.inicio <= p_ate AND ev.fim >= p_de;
$$;
GRANT EXECUTE ON FUNCTION public.agenda_crm(TIMESTAMPTZ, TIMESTAMPTZ) TO authenticated;

-- Atendente da pessoa logada (para o filtro "Minha agenda" no sistema)
CREATE OR REPLACE FUNCTION public.meu_atendente()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT id FROM attendants WHERE user_id = auth.uid() AND active LIMIT 1;
$$;
GRANT EXECUTE ON FUNCTION public.meu_atendente() TO authenticated;

NOTIFY pgrst, 'reload schema';
