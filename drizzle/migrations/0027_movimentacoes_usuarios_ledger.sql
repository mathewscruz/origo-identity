CREATE TABLE public.movimentacoes_usuarios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_tipo text NOT NULL CHECK (pessoa_tipo IN ('colaborador','terceiro')),
  pessoa_id uuid NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('entrada','saida')),
  ocorrido_em timestamptz NOT NULL DEFAULT now(),
  origem text,
  registrado_por text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX movimentacoes_usuarios_ocorrido_idx ON public.movimentacoes_usuarios (ocorrido_em);
CREATE INDEX movimentacoes_usuarios_pessoa_idx ON public.movimentacoes_usuarios (pessoa_tipo, pessoa_id, ocorrido_em DESC);
GRANT SELECT ON public.movimentacoes_usuarios TO authenticated;
GRANT ALL ON public.movimentacoes_usuarios TO service_role;
ALTER TABLE public.movimentacoes_usuarios ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Panel roles can select movimentacoes" ON public.movimentacoes_usuarios FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'platform_admin'::app_role) OR has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'operador'::app_role) OR has_role(auth.uid(), 'viewer'::app_role));

CREATE OR REPLACE FUNCTION public.movimentacao_registrar(p_tipo_pessoa text, p_id uuid, p_tipo text, p_origem text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_last text;
BEGIN
  IF COALESCE(current_setting('origo.skip_movimentacao', true), '') = 'on' THEN RETURN; END IF;
  SELECT tipo INTO v_last FROM public.movimentacoes_usuarios
   WHERE pessoa_tipo = p_tipo_pessoa AND pessoa_id = p_id ORDER BY ocorrido_em DESC LIMIT 1;
  -- entradas e saídas alternam: a mesma situação repetida não conta duas vezes
  IF v_last IS NOT DISTINCT FROM p_tipo THEN RETURN; END IF;
  INSERT INTO public.movimentacoes_usuarios (pessoa_tipo, pessoa_id, tipo, origem, registrado_por)
  VALUES (p_tipo_pessoa, p_id, p_tipo, p_origem, public.iam_backup_actor());
END $$;
REVOKE ALL ON FUNCTION public.movimentacao_registrar(text, uuid, text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.movimentacao_colaborador_trigger()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_in boolean := NEW.status::text IN ('ativo','ferias','afastado'); v_was boolean;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF v_in THEN PERFORM public.movimentacao_registrar('colaborador', NEW.id, 'entrada', COALESCE(NEW.origem, 'cadastro')); END IF;
  ELSE
    v_was := OLD.status::text IN ('ativo','ferias','afastado');
    IF v_was AND NOT v_in THEN PERFORM public.movimentacao_registrar('colaborador', NEW.id, 'saida', 'cadastro');
    ELSIF NOT v_was AND v_in THEN PERFORM public.movimentacao_registrar('colaborador', NEW.id, 'entrada', 'cadastro'); END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.movimentacao_terceiro_trigger()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF COALESCE(NEW.conta_servico, false) THEN RETURN NEW; END IF;
  IF TG_OP = 'INSERT' THEN
    IF NEW.ativo THEN PERFORM public.movimentacao_registrar('terceiro', NEW.id, 'entrada', 'cadastro'); END IF;
  ELSIF OLD.ativo AND NOT NEW.ativo THEN PERFORM public.movimentacao_registrar('terceiro', NEW.id, 'saida', 'cadastro');
  ELSIF NOT OLD.ativo AND NEW.ativo THEN PERFORM public.movimentacao_registrar('terceiro', NEW.id, 'entrada', 'cadastro');
  END IF;
  RETURN NEW;
END $$;

-- Histórico: o que já era contado + mudanças de cadastro que ficavam de fora
WITH ev AS (
  SELECT CASE WHEN e.colaborador_id IS NOT NULL THEN 'colaborador' ELSE 'terceiro' END pt,
         COALESCE(e.colaborador_id, e.terceiro_id) pid,
         CASE e.tipo WHEN 'joiner' THEN 'entrada' ELSE 'saida' END kind,
         COALESCE((SELECT min(q.processed_at) FROM public.iam_queue q
           WHERE q.status = 'success' AND q.processed_at IS NOT NULL AND q.processed_at >= e.created_at - interval '1 hour'
             AND ((e.colaborador_id IS NOT NULL AND q.colaborador_id = e.colaborador_id) OR (e.terceiro_id IS NOT NULL AND q.terceiro_id = e.terceiro_id))
             AND (CASE WHEN e.tipo = 'joiner' THEN q.action_type IN ('create','create_if_not_exists','enable_account','enable_user') ELSE q.action_type ILIKE '%disable%' END)
         ), e.updated_at) ts, 'evento_jml:'||COALESCE(e.origem,'?') src
  FROM public.eventos_jml e
  WHERE e.tipo IN ('joiner','leaver') AND e.status = 'executado' AND (e.colaborador_id IS NOT NULL OR e.terceiro_id IS NOT NULL)
), a1 AS (
  SELECT 'terceiro' pt, a.entidade_id::uuid pid, 'entrada'::text kind, a.timestamp ts, 'auditoria:'||a.acao src FROM public.auditoria a
  WHERE a.entidade = 'terceiros' AND a.acao IN ('criar_terceiro_glpi','criar_terceiro_glpi_lote') AND a.detalhes->>'ad_action' = 'created'
    AND a.entidade_id ~ '^[0-9a-fA-F-]{36}$'
), a2 AS (
  SELECT 'colaborador' pt, a.entidade_id::uuid pid, 'entrada'::text kind, a.timestamp ts, 'auditoria:'||a.acao src FROM public.auditoria a
  WHERE a.entidade = 'colaboradores' AND a.entidade_id ~ '^[0-9a-fA-F-]{36}$' AND (a.acao = 'telegram_joiner_iam_created' OR a.acao ILIKE '%joiner%created%')
), bk AS (
  SELECT 'colaborador' pt, b.record_id::uuid pid,
    CASE WHEN b.operation='INSERT' AND b.new_data->>'status' IN ('ativo','ferias','afastado') THEN 'entrada'
         WHEN b.operation='UPDATE' AND b.old_data->>'status' IN ('ativo','ferias','afastado') AND b.new_data->>'status' IN ('desligado','inativo') THEN 'saida'
         WHEN b.operation='UPDATE' AND b.old_data->>'status' IN ('desligado','inativo') AND b.new_data->>'status' IN ('ativo','ferias','afastado') THEN 'entrada' END kind,
    b.created_at ts, 'cadastro:colaborador' src
  FROM public.iam_change_backups b WHERE b.table_name='colaboradores' AND b.operation IN ('INSERT','UPDATE') AND b.record_id ~ '^[0-9a-fA-F-]{36}$'
), tr AS (
  SELECT 'terceiro' pt, a.entidade_id::uuid pid, CASE a.acao WHEN 'terceiro_cadastro_desativado' THEN 'saida' ELSE 'entrada' END kind, a.timestamp ts, 'cadastro:terceiro' src
  FROM public.auditoria a
  WHERE a.entidade='terceiros' AND a.entidade_id ~ '^[0-9a-fA-F-]{36}$'
    AND (a.acao IN ('terceiro_cadastro_desativado','terceiro_cadastro_reativado')
      OR (a.acao='terceiro_cadastro_criado' AND (a.detalhes->>'ativo')::boolean
          -- cargas de inventário (centenas de cadastros no mesmo dia) não são admissões
          AND (SELECT count(*) FROM public.auditoria x WHERE x.acao='terceiro_cadastro_criado'
                 AND (x.timestamp AT TIME ZONE 'America/Sao_Paulo')::date = (a.timestamp AT TIME ZONE 'America/Sao_Paulo')::date) < 100))
), neu AS (
  SELECT * FROM ev UNION ALL SELECT * FROM a1 UNION ALL SELECT * FROM a2
  UNION ALL SELECT * FROM bk WHERE bk.kind IS NOT NULL UNION ALL SELECT * FROM tr
), d AS (
  SELECT n.*, lag(n.kind) OVER (PARTITION BY n.pt, n.pid ORDER BY n.ts) prev FROM neu n WHERE n.ts IS NOT NULL
)
INSERT INTO public.movimentacoes_usuarios (pessoa_tipo, pessoa_id, tipo, ocorrido_em, origem, registrado_por)
SELECT pt, pid, kind, ts, src, 'historico' FROM d WHERE prev IS DISTINCT FROM kind;

CREATE TRIGGER trg_movimentacao_colaborador AFTER INSERT OR UPDATE OF status ON public.colaboradores
FOR EACH ROW EXECUTE FUNCTION public.movimentacao_colaborador_trigger();
CREATE TRIGGER trg_movimentacao_terceiro AFTER INSERT OR UPDATE OF ativo ON public.terceiros
FOR EACH ROW EXECUTE FUNCTION public.movimentacao_terceiro_trigger();

CREATE OR REPLACE FUNCTION public.dashboard_people_series(p_days integer DEFAULT 30)
RETURNS jsonb LANGUAGE sql STABLE SET search_path TO 'public', 'pg_temp' AS $function$
WITH days AS (
  SELECT ((now() AT TIME ZONE 'America/Sao_Paulo')::date - n)::date dia
  FROM generate_series(LEAST(GREATEST(COALESCE(p_days,30),1),366)-1, 0, -1) n
), daily AS (
  SELECT (m.ocorrido_em AT TIME ZONE 'America/Sao_Paulo')::date dia,
         count(DISTINCT (m.pessoa_tipo, m.pessoa_id)) FILTER (WHERE m.tipo = 'entrada') entradas,
         count(DISTINCT (m.pessoa_tipo, m.pessoa_id)) FILTER (WHERE m.tipo = 'saida') saidas
  FROM public.movimentacoes_usuarios m
  WHERE m.ocorrido_em >= now() - make_interval(days => LEAST(GREATEST(COALESCE(p_days,30),1),366) + 1)
    AND NOT (m.pessoa_tipo = 'terceiro' AND EXISTS (SELECT 1 FROM public.terceiros t WHERE t.id = m.pessoa_id AND t.conta_servico))
  GROUP BY 1
)
SELECT jsonb_agg(jsonb_build_object('dia', d.dia, 'entradas', COALESCE(x.entradas,0), 'saidas', COALESCE(x.saidas,0)) ORDER BY d.dia)
FROM days d LEFT JOIN daily x USING (dia);
$function$;

CREATE OR REPLACE FUNCTION public.dashboard_kpis(p_days integer DEFAULT 30)
 RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  WITH d AS (SELECT LEAST(GREATEST(COALESCE(p_days,30),1),365) n),
  q AS (
    SELECT
      count(*) FILTER (WHERE status='success' AND processed_at >= now() - make_interval(days => (SELECT n FROM d))) ok_cur,
      count(*) FILTER (WHERE status='success' AND processed_at <  now() - make_interval(days => (SELECT n FROM d)) AND processed_at >= now() - make_interval(days => 2*(SELECT n FROM d))) ok_prev,
      count(*) FILTER (WHERE status='failed' AND processed_at >= now() - interval '24 hours') fail_24h,
      count(*) FILTER (WHERE status='failed' AND processed_at >= now() - interval '48 hours' AND processed_at < now() - interval '24 hours') fail_prev,
      count(*) FILTER (WHERE status='waiting_approval') aguardando
    FROM public.iam_queue),
  mv AS (
    SELECT m.tipo, count(DISTINCT (m.pessoa_tipo, m.pessoa_id, (m.ocorrido_em AT TIME ZONE 'America/Sao_Paulo')::date)) n
    FROM public.movimentacoes_usuarios m
    WHERE m.ocorrido_em >= now() - make_interval(days => (SELECT n FROM d))
      AND NOT (m.pessoa_tipo = 'terceiro' AND EXISTS (SELECT 1 FROM public.terceiros t WHERE t.id = m.pessoa_id AND t.conta_servico))
    GROUP BY 1)
  SELECT jsonb_build_object(
    'pessoas_ativas', (SELECT count(*) FROM public.colaboradores WHERE status='ativo') + (SELECT count(*) FROM public.terceiros WHERE ativo),
    'admissoes', COALESCE((SELECT n FROM mv WHERE tipo='entrada'), 0),
    'desligamentos', COALESCE((SELECT n FROM mv WHERE tipo='saida'), 0),
    'eventos_parados', (SELECT count(*) FROM public.eventos_jml WHERE tipo IN ('joiner','leaver') AND status='pendente' AND created_at < now() - interval '7 days'),
    'execucoes', (SELECT ok_cur FROM q), 'execucoes_prev', (SELECT ok_prev FROM q),
    'falhas_24h', (SELECT fail_24h FROM q), 'falhas_prev', (SELECT fail_prev FROM q),
    'aguardando', (SELECT aguardando FROM q),
    'quarentena', (SELECT count(*) FROM public.colab_quarentena WHERE status='pendente'),
    'revisoes_abertas', (SELECT count(*) FROM public.revisoes WHERE status='em_andamento'),
    'excecoes_vencendo', (SELECT count(*) FROM public.excecoes WHERE status='aprovada' AND validade BETWEEN current_date AND current_date + 7),
    'terceiros_vencidos', (SELECT count(*) FROM public.terceiros WHERE ativo AND contrato_fim < current_date),
    'licencas', (SELECT COALESCE(jsonb_agg(jsonb_build_object('nome', COALESCE(friendly_name, nome), 'total', total, 'em_uso', em_uso) ORDER BY em_uso DESC), '[]') FROM (SELECT * FROM public.entra_licencas WHERE total > 0 AND total < 100000 ORDER BY em_uso DESC LIMIT 6) l),
    'agente', (SELECT jsonb_build_object('last_seen_at', max(last_seen_at)) FROM public.iam_agent_status)
  )
$function$;