-- ============================================================
-- Estrutura unificada da Lavoura (dez/2026)
-- Sistema da Franquia como base: unidade no centro, jornada com
-- previsão de inauguração, missões com responsável, link da unidade
-- (link hub), delivery por unidade e criação da unidade pelo CRM.
--
-- Tudo aditivo e idempotente: pode rodar mais de uma vez sem perder dado.
-- ============================================================

-- ---------- 1. Unidade: código, cidade, jornada ----------
ALTER TABLE public.unidades
  ADD COLUMN IF NOT EXISTS fase TEXT NOT NULL DEFAULT 'implantacao',
  ADD COLUMN IF NOT EXISTS codigo TEXT,
  ADD COLUMN IF NOT EXISTS bairro TEXT,
  ADD COLUMN IF NOT EXISTS cidade TEXT,
  ADD COLUMN IF NOT EXISTS uf TEXT,
  ADD COLUMN IF NOT EXISTS jornada_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  ADD COLUMN IF NOT EXISTS etapa_atual INTEGER NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS etapa_desde TIMESTAMPTZ NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS inaugurada_em DATE,
  ADD COLUMN IF NOT EXISTS delivery_ativo BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS crm_lead_id UUID;

-- Gera o código "bairro-numero" (ex.: caimbe-006)
CREATE OR REPLACE FUNCTION public.lavoura_slug(_txt TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT trim(both '-' FROM regexp_replace(
    lower(translate(coalesce(_txt, ''),
      'ÁÀÂÃÄáàâãäÉÈÊËéèêëÍÌÎÏíìîïÓÒÔÕÖóòôõöÚÙÛÜúùûüÇçÑñ',
      'AAAAAaaaaaEEEEeeeeIIIIiiiiOOOOOoooooUUUUuuuuCcNn')),
    '[^a-z0-9]+', '-', 'g'));
$$;

CREATE OR REPLACE FUNCTION public.unidade_codigo_base(_nome TEXT, _bairro TEXT, _numero TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE AS $$
  SELECT nullif(public.lavoura_slug(coalesce(nullif(_bairro, ''), regexp_replace(coalesce(_nome, ''), '^(lavoura|lavanderia)\s+(lavoura\s+)?', '', 'i'))), '')
         || '-' || lpad(coalesce(nullif(regexp_replace(coalesce(_numero, ''), '\D', '', 'g'), ''), '0'), 3, '0');
$$;

-- Bairro, cidade e UF a partir do nome atual
--   "Lavoura Liberdade - Boa Vista/RR" → bairro Liberdade, Boa Vista, RR
--   "Lavoura RN - Nova Parnamirim"     → bairro Nova Parnamirim
--   "Lavoura Tijucas"                  → bairro Tijucas
UPDATE public.unidades SET
  bairro = coalesce(bairro, trim(CASE
    WHEN nome ~ ' - ' AND split_part(nome, ' - ', 2) !~ '/' THEN split_part(nome, ' - ', 2)
    ELSE regexp_replace(split_part(nome, ' - ', 1), '^(lavoura|lavanderia)\s+(lavoura\s+)?', '', 'i') END)),
  cidade = coalesce(cidade, CASE WHEN split_part(nome, ' - ', 2) ~ '/' THEN trim(split_part(split_part(nome, ' - ', 2), '/', 1)) END),
  uf = coalesce(uf, CASE WHEN split_part(nome, ' - ', 2) ~ '/' THEN upper(trim(split_part(split_part(nome, ' - ', 2), '/', 2))) END)
WHERE codigo IS NULL AND nome IS NOT NULL;

-- Preenche o código das unidades que já existem
UPDATE public.unidades u
SET codigo = coalesce(public.unidade_codigo_base(u.nome, u.bairro, u.numero), 'unidade-' || lpad(regexp_replace(u.numero, '\D', '', 'g'), 3, '0'))
WHERE u.codigo IS NULL;

-- Resolve códigos repetidos (raro) acrescentando o id curto
UPDATE public.unidades u
SET codigo = u.codigo || '-' || left(u.id::text, 4)
WHERE EXISTS (SELECT 1 FROM public.unidades o WHERE o.codigo = u.codigo AND o.id < u.id);

CREATE UNIQUE INDEX IF NOT EXISTS unidades_codigo_key ON public.unidades (codigo);

-- Início da jornada das unidades antigas = data em que foram criadas
UPDATE public.unidades SET jornada_inicio = created_at::date WHERE jornada_inicio = CURRENT_DATE AND created_at::date < CURRENT_DATE;

-- ---------- 2. Etapas e missões ----------
ALTER TABLE public.jornada_etapas
  ADD COLUMN IF NOT EXISTS prazo_dias INTEGER NOT NULL DEFAULT 15;

INSERT INTO public.jornada_etapas (numero, nome, descricao, ordem, prazo_dias)
SELECT 7, 'Cuidando da Lavoura', 'Aulas e capacitações para a gestão contínua da unidade', 7, 30
WHERE NOT EXISTS (SELECT 1 FROM public.jornada_etapas WHERE numero = 7);
UPDATE public.jornada_etapas SET prazo_dias = 30 WHERE numero = 7 AND prazo_dias = 15;

ALTER TABLE public.jornada_subitens
  ADD COLUMN IF NOT EXISTS responsavel TEXT NOT NULL DEFAULT 'franqueado',
  ADD COLUMN IF NOT EXISTS obrigatoria BOOLEAN NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS automatica TEXT,
  ADD COLUMN IF NOT EXISTS descricao TEXT;

ALTER TABLE public.jornada_subitens DROP CONSTRAINT IF EXISTS jornada_subitens_responsavel_check;
ALTER TABLE public.jornada_subitens
  ADD CONSTRAINT jornada_subitens_responsavel_check CHECK (responsavel IN ('franqueado', 'franqueadora'));

-- Responsáveis iniciais (o admin pode ajustar depois na tela de missões)
UPDATE public.jornada_subitens SET responsavel = 'franqueadora'
WHERE responsavel = 'franqueado' AND (
     texto ILIKE 'Pré-contrato%'
  OR texto ILIKE 'Reunião com arquiteto%'
  OR texto ILIKE 'Reunião com a Max Pan%'
  OR texto ILIKE 'Assinatura do contrato%'
  OR texto ILIKE 'Reunião de entrega do projeto%'
  OR texto ILIKE 'Acompanhamento%obra%'
  OR texto ILIKE 'Dúvidas de mão de obra%'
  OR texto ILIKE 'Pedido de adesivos%'
  OR texto ILIKE 'Instalação das máquinas%'
  OR texto ILIKE 'Teste das máquinas%'
  OR texto ILIKE 'Treinamento de marketing%'
  OR texto ILIKE 'Tráfego pago%'
  OR texto ILIKE 'Pré-marketing%'
  OR texto ILIKE 'Evento de inauguração%'
  OR texto ILIKE 'Aula:%');

-- Missões que o próprio sistema conclui
UPDATE public.jornada_subitens SET automatica = 'pre_contrato' WHERE automatica IS NULL AND texto ILIKE 'Pré-contrato%';
UPDATE public.jornada_subitens SET automatica = 'contrato' WHERE automatica IS NULL AND texto ILIKE 'Assinatura do contrato%';

INSERT INTO public.jornada_subitens (etapa_id, texto, ordem, responsavel, automatica, descricao)
SELECT e.id, 'Link da unidade publicado', 100, 'franqueado', 'link_publicado',
       'Preencha os dados do link na aba Marketing e publique.'
FROM public.jornada_etapas e
WHERE e.numero = 5
  AND NOT EXISTS (SELECT 1 FROM public.jornada_subitens s WHERE s.automatica = 'link_publicado');

-- Quem marcou e de onde veio
ALTER TABLE public.jornada_progresso
  ADD COLUMN IF NOT EXISTS concluido_por UUID,
  ADD COLUMN IF NOT EXISTS origem TEXT;

-- Histórico de mudança de etapa
CREATE TABLE IF NOT EXISTS public.jornada_movimentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unidade_id UUID NOT NULL REFERENCES public.unidades(id) ON DELETE CASCADE,
  de_etapa INTEGER,
  para_etapa INTEGER NOT NULL,
  origem TEXT NOT NULL DEFAULT 'manual',
  com_pendencia BOOLEAN NOT NULL DEFAULT false,
  por UUID,
  em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_jornada_mov_unidade ON public.jornada_movimentos (unidade_id, em DESC);
ALTER TABLE public.jornada_movimentos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin lê movimentos" ON public.jornada_movimentos;
CREATE POLICY "Admin lê movimentos" ON public.jornada_movimentos FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Franqueado lê próprios movimentos" ON public.jornada_movimentos;
CREATE POLICY "Franqueado lê próprios movimentos" ON public.jornada_movimentos FOR SELECT TO authenticated
  USING (unidade_id = public.get_my_unidade_id());
GRANT SELECT ON public.jornada_movimentos TO authenticated;
GRANT ALL ON public.jornada_movimentos TO service_role;

-- Franqueado marca as missões dele (valem na hora)
DROP POLICY IF EXISTS "Franqueado marca próprias missões" ON public.jornada_progresso;
CREATE POLICY "Franqueado marca próprias missões" ON public.jornada_progresso FOR INSERT TO authenticated
  WITH CHECK (
    unidade_id = public.get_my_unidade_id()
    AND EXISTS (SELECT 1 FROM public.jornada_subitens s WHERE s.id = subitem_id AND s.responsavel = 'franqueado' AND s.automatica IS NULL)
  );
DROP POLICY IF EXISTS "Franqueado atualiza próprias missões" ON public.jornada_progresso;
CREATE POLICY "Franqueado atualiza próprias missões" ON public.jornada_progresso FOR UPDATE TO authenticated
  USING (unidade_id = public.get_my_unidade_id())
  WITH CHECK (
    unidade_id = public.get_my_unidade_id()
    AND EXISTS (SELECT 1 FROM public.jornada_subitens s WHERE s.id = subitem_id AND s.responsavel = 'franqueado' AND s.automatica IS NULL)
  );

-- Etapa em que cada unidade está hoje:
--   unidade ativa (operando) → fora do quadro (8);
--   demais → primeira etapa com missão obrigatória pendente.
UPDATE public.unidades u SET etapa_atual = CASE
  WHEN u.fase = 'ativa' THEN 8
  ELSE coalesce((
    SELECT min(e.numero) FROM public.jornada_etapas e
    WHERE e.numero <= 7 AND EXISTS (
      SELECT 1 FROM public.jornada_subitens s
      LEFT JOIN public.jornada_progresso p ON p.subitem_id = s.id AND p.unidade_id = u.id
      WHERE s.etapa_id = e.id AND s.obrigatoria AND coalesce(p.concluido, false) = false)
  ), 8) END
WHERE NOT EXISTS (SELECT 1 FROM public.jornada_movimentos m WHERE m.unidade_id = u.id);

-- ---------- 3. Avanço de etapa ----------
-- Move a unidade para outra etapa e registra o histórico.
-- Etapa 6 concluída → inaugurada (fase ativa). Etapa 8 = fora do quadro.
CREATE OR REPLACE FUNCTION public.jornada_mover(_unidade UUID, _para INTEGER, _origem TEXT DEFAULT 'manual')
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _de INTEGER;
  _pend BOOLEAN;
BEGIN
  -- Chamada direta (fora de gatilho) só pela franqueadora
  IF pg_trigger_depth() = 0 AND NOT public.has_role(auth.uid(), 'admin'::app_role) THEN
    RAISE EXCEPTION 'Só a franqueadora move a unidade de etapa.';
  END IF;
  IF _para < 1 OR _para > 8 THEN RAISE EXCEPTION 'Etapa inválida.'; END IF;

  SELECT etapa_atual INTO _de FROM unidades WHERE id = _unidade FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unidade não encontrada.'; END IF;
  IF _de = _para THEN RETURN; END IF;

  SELECT EXISTS (
    SELECT 1 FROM jornada_subitens s
    JOIN jornada_etapas e ON e.id = s.etapa_id
    LEFT JOIN jornada_progresso p ON p.subitem_id = s.id AND p.unidade_id = _unidade
    WHERE e.numero >= _de AND e.numero < _para AND s.obrigatoria AND coalesce(p.concluido, false) = false
  ) INTO _pend;

  UPDATE unidades SET
    etapa_atual = _para,
    etapa_desde = now(),
    inaugurada_em = CASE WHEN _para >= 7 THEN coalesce(inaugurada_em, CURRENT_DATE) WHEN _para < 7 THEN NULL ELSE inaugurada_em END,
    fase = CASE WHEN _para >= 7 THEN 'ativa' WHEN _para >= 4 THEN 'obra' ELSE 'implantacao' END
  WHERE id = _unidade;

  INSERT INTO jornada_movimentos (unidade_id, de_etapa, para_etapa, origem, com_pendencia, por)
  VALUES (_unidade, _de, _para, _origem, _pend AND _para > _de, auth.uid());
END $$;
GRANT EXECUTE ON FUNCTION public.jornada_mover(UUID, INTEGER, TEXT) TO authenticated;

-- Quando todas as missões obrigatórias da etapa atual são concluídas,
-- a unidade avança sozinha para a próxima etapa.
CREATE OR REPLACE FUNCTION public.jornada_auto_avancar()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _etapa INTEGER;
  _num INTEGER;
  _falta BOOLEAN;
BEGIN
  IF NOT NEW.concluido THEN RETURN NEW; END IF;
  SELECT etapa_atual INTO _etapa FROM unidades WHERE id = NEW.unidade_id;
  SELECT e.numero INTO _num FROM jornada_subitens s JOIN jornada_etapas e ON e.id = s.etapa_id WHERE s.id = NEW.subitem_id;
  IF _num IS DISTINCT FROM _etapa OR _etapa >= 8 THEN RETURN NEW; END IF;

  SELECT EXISTS (
    SELECT 1 FROM jornada_subitens s
    JOIN jornada_etapas e ON e.id = s.etapa_id
    LEFT JOIN jornada_progresso p ON p.subitem_id = s.id AND p.unidade_id = NEW.unidade_id
    WHERE e.numero = _etapa AND s.obrigatoria AND coalesce(p.concluido, false) = false
  ) INTO _falta;

  IF NOT _falta THEN
    PERFORM jornada_mover(NEW.unidade_id, _etapa + 1, 'automatico');
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS trg_jornada_auto_avancar ON public.jornada_progresso;
CREATE TRIGGER trg_jornada_auto_avancar
  AFTER INSERT OR UPDATE OF concluido ON public.jornada_progresso
  FOR EACH ROW EXECUTE FUNCTION public.jornada_auto_avancar();

-- Conclui uma missão automática (usada pelos gatilhos abaixo)
CREATE OR REPLACE FUNCTION public.jornada_concluir_automatica(_unidade UUID, _chave TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO jornada_progresso (unidade_id, subitem_id, concluido, concluido_em, origem)
  SELECT _unidade, s.id, true, now(), 'sistema'
  FROM jornada_subitens s WHERE s.automatica = _chave
  ON CONFLICT (unidade_id, subitem_id)
  DO UPDATE SET concluido = true, concluido_em = coalesce(jornada_progresso.concluido_em, now()), origem = 'sistema'
  WHERE jornada_progresso.concluido = false;
END $$;

REVOKE EXECUTE ON FUNCTION public.jornada_concluir_automatica(UUID, TEXT) FROM PUBLIC, anon, authenticated;

-- Pré-contrato / contrato anexados na unidade → missão concluída
CREATE OR REPLACE FUNCTION public.jornada_doc_automatico()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NEW.tipo IN ('pre_contrato', 'contrato') THEN
    PERFORM jornada_concluir_automatica(NEW.unidade_id, NEW.tipo);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_jornada_doc_automatico ON public.unidade_documentos;
CREATE TRIGGER trg_jornada_doc_automatico
  AFTER INSERT ON public.unidade_documentos
  FOR EACH ROW EXECUTE FUNCTION public.jornada_doc_automatico();

-- ---------- 4. Link da unidade (link hub) ----------
CREATE TABLE IF NOT EXISTS public.unidade_link (
  unidade_id UUID PRIMARY KEY REFERENCES public.unidades(id) ON DELETE CASCADE,
  titulo TEXT,
  descricao TEXT,
  whatsapp TEXT,
  instagram TEXT,
  endereco TEXT,
  maps_url TEXT,
  horario TEXT,
  avaliacao_url TEXT,
  foto_url TEXT,
  botoes JSONB NOT NULL DEFAULT '[]'::jsonb,
  publicado BOOLEAN NOT NULL DEFAULT false,
  acessos INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.unidade_link ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admin gerencia links" ON public.unidade_link;
CREATE POLICY "Admin gerencia links" ON public.unidade_link FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));
DROP POLICY IF EXISTS "Franqueado gerencia próprio link" ON public.unidade_link;
CREATE POLICY "Franqueado gerencia próprio link" ON public.unidade_link FOR ALL TO authenticated
  USING (unidade_id = public.get_my_unidade_id())
  WITH CHECK (unidade_id = public.get_my_unidade_id());
GRANT SELECT, INSERT, UPDATE ON public.unidade_link TO authenticated;
GRANT ALL ON public.unidade_link TO service_role;

-- Toda unidade nasce com o link em rascunho
INSERT INTO public.unidade_link (unidade_id, titulo)
SELECT u.id, 'Lavoura ' || coalesce(nullif(u.bairro, ''), nullif(u.nome, ''), u.numero)
FROM public.unidades u
ON CONFLICT (unidade_id) DO NOTHING;

CREATE OR REPLACE FUNCTION public.unidade_nova_defaults()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _base TEXT; _cod TEXT; _n INTEGER := 1;
BEGIN
  IF NEW.codigo IS NULL OR NEW.codigo = '' THEN
    _base := coalesce(unidade_codigo_base(NEW.nome, NEW.bairro, NEW.numero), 'unidade-' || lpad(regexp_replace(NEW.numero, '\D', '', 'g'), 3, '0'));
    _cod := _base;
    WHILE EXISTS (SELECT 1 FROM unidades WHERE codigo = _cod) LOOP
      _n := _n + 1; _cod := _base || '-' || _n;
    END LOOP;
    NEW.codigo := _cod;
  ELSE
    NEW.codigo := lavoura_slug(NEW.codigo);
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_unidade_nova_defaults ON public.unidades;
CREATE TRIGGER trg_unidade_nova_defaults
  BEFORE INSERT ON public.unidades
  FOR EACH ROW EXECUTE FUNCTION public.unidade_nova_defaults();

CREATE OR REPLACE FUNCTION public.unidade_nova_link()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO unidade_link (unidade_id, titulo)
  VALUES (NEW.id, 'Lavoura ' || coalesce(nullif(NEW.bairro, ''), nullif(NEW.nome, ''), NEW.numero))
  ON CONFLICT (unidade_id) DO NOTHING;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_unidade_nova_link ON public.unidades;
CREATE TRIGGER trg_unidade_nova_link
  AFTER INSERT ON public.unidades
  FOR EACH ROW EXECUTE FUNCTION public.unidade_nova_link();

-- Publicou o link → missão "Link da unidade publicado" concluída
CREATE OR REPLACE FUNCTION public.unidade_link_publicado()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  IF NEW.publicado AND (TG_OP = 'INSERT' OR NOT OLD.publicado) THEN
    PERFORM jornada_concluir_automatica(NEW.unidade_id, 'link_publicado');
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_unidade_link_publicado ON public.unidade_link;
CREATE TRIGGER trg_unidade_link_publicado
  BEFORE INSERT OR UPDATE ON public.unidade_link
  FOR EACH ROW EXECUTE FUNCTION public.unidade_link_publicado();

-- Página pública do link: só devolve dados se o link estiver publicado
CREATE OR REPLACE FUNCTION public.link_publico(_codigo TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _r JSONB; _id UUID;
BEGIN
  SELECT u.id, jsonb_build_object(
    'codigo', u.codigo, 'numero', u.numero, 'nome', u.nome, 'bairro', u.bairro, 'cidade', u.cidade, 'uf', u.uf,
    'titulo', l.titulo, 'descricao', l.descricao, 'whatsapp', l.whatsapp, 'instagram', l.instagram,
    'endereco', coalesce(l.endereco, u.endereco), 'maps_url', l.maps_url, 'horario', l.horario,
    'avaliacao_url', l.avaliacao_url, 'foto_url', l.foto_url, 'botoes', l.botoes,
    'delivery_slug', CASE WHEN u.delivery_ativo THEN (SELECT d.slug FROM delivery_unidades d WHERE d.unidade_id = u.id AND d.ativo LIMIT 1) END)
  INTO _id, _r
  FROM unidades u JOIN unidade_link l ON l.unidade_id = u.id
  WHERE u.codigo = lower(_codigo) AND l.publicado AND u.ativo;
  IF _id IS NOT NULL THEN
    UPDATE unidade_link SET acessos = acessos + 1 WHERE unidade_id = _id;
  END IF;
  RETURN _r;
END $$;
GRANT EXECUTE ON FUNCTION public.link_publico(TEXT) TO anon, authenticated;

-- ---------- 5. Delivery por unidade ----------
ALTER TABLE public.delivery_unidades
  ADD COLUMN IF NOT EXISTS unidade_id UUID REFERENCES public.unidades(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS ativo BOOLEAN NOT NULL DEFAULT true;
CREATE UNIQUE INDEX IF NOT EXISTS delivery_unidades_unidade_key ON public.delivery_unidades (unidade_id) WHERE unidade_id IS NOT NULL;

-- O delivery que já existe (e os pedidos dele) passa a pertencer à Liberdade
UPDATE public.delivery_unidades d SET unidade_id = u.id
FROM public.unidades u
WHERE d.unidade_id IS NULL
  AND (d.nome ILIKE '%liberdade%' OR d.slug ILIKE '%liberdade%')
  AND (u.nome ILIKE '%liberdade%' OR u.codigo ILIKE 'liberdade%')
  AND NOT EXISTS (SELECT 1 FROM public.delivery_unidades x WHERE x.unidade_id = u.id);

UPDATE public.unidades u SET delivery_ativo = true
WHERE EXISTS (SELECT 1 FROM public.delivery_unidades d WHERE d.unidade_id = u.id AND d.ativo);

-- Colunas novas visíveis (a tabela usa permissão por coluna)
GRANT SELECT (ativo, unidade_id) ON public.delivery_unidades TO anon, authenticated;

-- A página de pedido consulta se o delivery da unidade está ligado
CREATE OR REPLACE FUNCTION public.delivery_ativo_por_slug(_slug TEXT)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce((SELECT ativo FROM delivery_unidades WHERE slug = _slug), true);
$$;
GRANT EXECUTE ON FUNCTION public.delivery_ativo_por_slug(TEXT) TO anon, authenticated;

-- Pedido novo só entra se o delivery da unidade estiver ligado
CREATE OR REPLACE FUNCTION public.delivery_bloqueia_pausado()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF EXISTS (SELECT 1 FROM delivery_unidades d WHERE d.id = NEW.unidade_id AND NOT d.ativo) THEN
    RAISE EXCEPTION 'O delivery desta unidade está pausado no momento.';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_delivery_bloqueia_pausado ON public.pedidos_delivery;
CREATE TRIGGER trg_delivery_bloqueia_pausado
  BEFORE INSERT ON public.pedidos_delivery
  FOR EACH ROW EXECUTE FUNCTION public.delivery_bloqueia_pausado();

-- Liga/desliga o delivery (franqueado da unidade ou franqueadora).
-- Na primeira vez, cria a operação de delivery da unidade com o mesmo código.
CREATE OR REPLACE FUNCTION public.delivery_alternar(_unidade UUID, _ligar BOOLEAN)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _u unidades%ROWTYPE; _slug TEXT;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin'::app_role) OR public.get_my_unidade_id() = _unidade) THEN
    RAISE EXCEPTION 'Sem permissão para esta unidade.';
  END IF;
  SELECT * INTO _u FROM unidades WHERE id = _unidade;
  IF NOT FOUND THEN RAISE EXCEPTION 'Unidade não encontrada.'; END IF;

  SELECT slug INTO _slug FROM delivery_unidades WHERE unidade_id = _unidade;
  IF _slug IS NULL AND _ligar THEN
    _slug := _u.codigo;
    INSERT INTO delivery_unidades (nome, slug, cidade, unidade_id, ativo, endereco_completo)
    VALUES ('Lavoura ' || coalesce(nullif(_u.bairro, ''), nullif(_u.nome, ''), _u.numero), _slug, coalesce(_u.cidade, 'Boa Vista'), _unidade, true, _u.endereco);
  ELSIF _slug IS NOT NULL THEN
    UPDATE delivery_unidades SET ativo = _ligar WHERE unidade_id = _unidade;
  END IF;

  UPDATE unidades SET delivery_ativo = _ligar WHERE id = _unidade;
  RETURN _slug;
END $$;
GRANT EXECUTE ON FUNCTION public.delivery_alternar(UUID, BOOLEAN) TO authenticated;

-- ---------- 6. Venda fechada no CRM → unidade criada ----------
CREATE OR REPLACE FUNCTION public.criar_unidade_do_lead(_lead UUID, _bairro TEXT, _cidade TEXT, _uf TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _existe unidades%ROWTYPE;
  _num TEXT;
  _id UUID;
  _cod TEXT;
  _nome TEXT;
BEGIN
  IF NOT (public.has_role(auth.uid(), 'admin'::app_role)
          OR EXISTS (SELECT 1 FROM attendants a WHERE a.user_id = auth.uid())) THEN
    RAISE EXCEPTION 'Sem permissão para criar unidade.';
  END IF;
  IF coalesce(trim(_bairro), '') = '' OR coalesce(trim(_cidade), '') = '' THEN
    RAISE EXCEPTION 'Informe o bairro e a cidade da unidade.';
  END IF;

  SELECT * INTO _existe FROM unidades WHERE crm_lead_id = _lead;
  IF FOUND THEN
    RETURN jsonb_build_object('id', _existe.id, 'codigo', _existe.codigo, 'numero', _existe.numero, 'ja_existia', true);
  END IF;

  SELECT lpad((coalesce(max(nullif(regexp_replace(numero, '\D', '', 'g'), '')::int), 0) + 1)::text, 3, '0')
  INTO _num FROM unidades;
  SELECT name INTO _nome FROM leads WHERE id = _lead;

  INSERT INTO unidades (numero, nome, bairro, cidade, uf, crm_lead_id, jornada_inicio, etapa_atual, etapa_desde, fase)
  VALUES (_num, 'Lavoura ' || trim(_bairro), trim(_bairro), trim(_cidade), upper(nullif(trim(_uf), '')), _lead, CURRENT_DATE, 1, now(), 'implantacao')
  RETURNING id, codigo INTO _id, _cod;

  INSERT INTO jornada_movimentos (unidade_id, de_etapa, para_etapa, origem, por)
  VALUES (_id, NULL, 1, 'crm', auth.uid());

  RETURN jsonb_build_object('id', _id, 'codigo', _cod, 'numero', _num, 'franqueado', _nome, 'ja_existia', false);
END $$;
GRANT EXECUTE ON FUNCTION public.criar_unidade_do_lead(UUID, TEXT, TEXT, TEXT) TO authenticated;

-- Consulta leve para o CRM mostrar a unidade de um lead
CREATE OR REPLACE FUNCTION public.unidade_do_lead(_lead UUID)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object('id', u.id, 'codigo', u.codigo, 'numero', u.numero, 'etapa_atual', u.etapa_atual,
         'etapa_nome', (SELECT e.nome FROM jornada_etapas e WHERE e.numero = u.etapa_atual))
  FROM unidades u
  WHERE u.crm_lead_id = _lead
    AND (public.has_role(auth.uid(), 'admin'::app_role) OR EXISTS (SELECT 1 FROM attendants a WHERE a.user_id = auth.uid()));
$$;
GRANT EXECUTE ON FUNCTION public.unidade_do_lead(UUID) TO authenticated;

-- ---------- 7. Admin por papel (não só por e-mail) ----------
CREATE OR REPLACE FUNCTION public.sou_admin()
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT public.has_role(auth.uid(), 'admin'::app_role);
$$;
GRANT EXECUTE ON FUNCTION public.sou_admin() TO authenticated;

NOTIFY pgrst, 'reload schema';
