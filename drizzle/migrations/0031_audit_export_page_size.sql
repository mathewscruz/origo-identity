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
        OFFSET GREATEST(p_page - 1, 0) * LEAST(GREATEST(p_page_size, 1), 1000)
        LIMIT LEAST(GREATEST(p_page_size, 1), 1000)
      ) page_rows
    ), '[]'::jsonb),
    'total', (SELECT value FROM total)
  );
$$;