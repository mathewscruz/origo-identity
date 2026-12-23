CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA public;

CREATE OR REPLACE FUNCTION public.iam_search_normalize(value text)
RETURNS text
LANGUAGE sql
STABLE
PARALLEL SAFE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  SELECT public.unaccent(lower(coalesce(value, '')));
$$;

CREATE OR REPLACE FUNCTION public.auditoria_filter_options()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  SELECT jsonb_build_object(
    'entidades', coalesce((SELECT jsonb_agg(x.nome ORDER BY x.nome) FROM (SELECT DISTINCT entidade AS nome FROM public.auditoria WHERE entidade IS NOT NULL) x), '[]'::jsonb),
    'operadores', coalesce((SELECT jsonb_agg(x.nome ORDER BY x.nome) FROM (SELECT DISTINCT operador AS nome FROM public.auditoria WHERE operador IS NOT NULL) x), '[]'::jsonb),
    'acoes', coalesce((SELECT jsonb_agg(x.nome ORDER BY x.nome) FROM (SELECT DISTINCT acao AS nome FROM public.auditoria WHERE acao IS NOT NULL) x), '[]'::jsonb)
  );
$$;

CREATE OR REPLACE FUNCTION public.auditoria_search_page(
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
  p_search text DEFAULT NULL,
  p_entidade text DEFAULT NULL,
  p_operador text DEFAULT NULL,
  p_acao text DEFAULT NULL,
  p_from timestamptz DEFAULT NULL,
  p_to timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH filtered AS (
    SELECT a.*
    FROM public.auditoria a
    WHERE (p_entidade IS NULL OR a.entidade = p_entidade)
      AND (p_operador IS NULL OR a.operador = p_operador)
      AND (p_acao IS NULL OR a.acao = p_acao)
      AND (p_from IS NULL OR a.timestamp >= p_from)
      AND (p_to IS NULL OR a.timestamp < p_to)
      AND (
        nullif(trim(coalesce(p_search, '')), '') IS NULL OR
        public.iam_search_normalize(concat_ws(' ', a.acao, a.resumo, a.operador, a.entidade, a.entidade_id))
          LIKE '%' || public.iam_search_normalize(trim(p_search)) || '%'
      )
  ), total AS (
    SELECT count(*)::bigint AS value FROM filtered
  )
  SELECT jsonb_build_object(
    'rows', coalesce((
      SELECT jsonb_agg(to_jsonb(page_rows))
      FROM (
        SELECT * FROM filtered
        ORDER BY timestamp DESC, id DESC
        OFFSET GREATEST(p_page - 1, 0) * LEAST(GREATEST(p_page_size, 1), 100)
        LIMIT LEAST(GREATEST(p_page_size, 1), 100)
      ) page_rows
    ), '[]'::jsonb),
    'total', (SELECT value FROM total)
  );
$$;

CREATE OR REPLACE FUNCTION public.iam_queue_search_page(
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
  p_status text[] DEFAULT NULL,
  p_action_type text DEFAULT NULL,
  p_requested_by text DEFAULT NULL,
  p_search text DEFAULT NULL,
  p_processed_from timestamptz DEFAULT NULL,
  p_only_critical boolean DEFAULT false,
  p_colaborador_id uuid DEFAULT NULL,
  p_terceiro_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH filtered AS (
    SELECT q.*
    FROM public.iam_queue q
    WHERE (p_status IS NULL OR cardinality(p_status) = 0 OR q.status = ANY(p_status))
      AND (p_action_type IS NULL OR q.action_type = p_action_type)
      AND (p_requested_by IS NULL OR q.requested_by = p_requested_by)
      AND (p_processed_from IS NULL OR q.processed_at >= p_processed_from)
      AND (p_colaborador_id IS NULL OR q.colaborador_id = p_colaborador_id)
      AND (p_terceiro_id IS NULL OR q.terceiro_id = p_terceiro_id)
      AND (
        NOT p_only_critical OR
        q.action_type LIKE 'disable%' OR q.action_type LIKE 'remove%' OR q.action_type LIKE 'delete%' OR
        q.action_type IN ('review_orphan_entra', 'sync_status_from_ad') OR
        q.payload_json->>'reason' = 'status_divergence'
      )
      AND (
        nullif(trim(coalesce(p_search, '')), '') IS NULL OR
        public.iam_search_normalize(concat_ws(
          ' ', q.target_identity, q.payload_json->>'displayName', q.payload_json->>'mail',
          q.payload_json->>'samAccountName', q.correlation_id, q.requested_by
        )) LIKE '%' || public.iam_search_normalize(trim(p_search)) || '%'
      )
  ), total AS (
    SELECT count(*)::bigint AS value FROM filtered
  )
  SELECT jsonb_build_object(
    'rows', coalesce((
      SELECT jsonb_agg(to_jsonb(page_rows))
      FROM (
        SELECT * FROM filtered
        ORDER BY created_at DESC, id DESC
        OFFSET GREATEST(p_page - 1, 0) * LEAST(GREATEST(p_page_size, 1), 100)
        LIMIT LEAST(GREATEST(p_page_size, 1), 100)
      ) page_rows
    ), '[]'::jsonb),
    'total', (SELECT value FROM total)
  );
$$;

REVOKE ALL ON FUNCTION public.iam_search_normalize(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.auditoria_filter_options() FROM PUBLIC;
REVOKE ALL ON FUNCTION public.auditoria_search_page(integer, integer, text, text, text, text, timestamptz, timestamptz) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.iam_queue_search_page(integer, integer, text[], text, text, text, timestamptz, boolean, uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.iam_search_normalize(text) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.auditoria_filter_options() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.auditoria_search_page(integer, integer, text, text, text, text, timestamptz, timestamptz) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.iam_queue_search_page(integer, integer, text[], text, text, text, timestamptz, boolean, uuid, uuid) TO authenticated, service_role;