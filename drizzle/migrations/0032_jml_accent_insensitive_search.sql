CREATE OR REPLACE FUNCTION public.eventos_jml_search_page(
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
  p_search text DEFAULT NULL,
  p_tipo text DEFAULT NULL,
  p_origem text DEFAULT NULL,
  p_since timestamptz DEFAULT NULL
)
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public, pg_temp
AS $$
  WITH filtered AS (
    SELECT e.*
    FROM public.eventos_jml e
    WHERE (p_tipo IS NULL OR e.tipo::text = p_tipo)
      AND (p_origem IS NULL OR e.origem = p_origem)
      AND (p_since IS NULL OR e.created_at >= p_since)
      AND (
        nullif(trim(coalesce(p_search, '')), '') IS NULL OR
        public.iam_search_normalize(e.colaborador_nome) LIKE '%' || public.iam_search_normalize(trim(p_search)) || '%'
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
REVOKE ALL ON FUNCTION public.eventos_jml_search_page(integer, integer, text, text, text, timestamptz) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.eventos_jml_search_page(integer, integer, text, text, text, timestamptz) TO authenticated, service_role;