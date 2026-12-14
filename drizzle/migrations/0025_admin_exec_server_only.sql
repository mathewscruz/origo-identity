CREATE OR REPLACE FUNCTION public.admin_exec_ddl(p_sql text, p_description text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_actor text;
BEGIN
  IF COALESCE(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'Acesso negado: função disponível apenas pelo servidor' USING ERRCODE='42501';
  END IF;
  v_actor := COALESCE(NULLIF(current_setting('request.headers', true),'')::json ->> 'x-iam-actor', 'servidor');
  INSERT INTO public.auditoria(acao, entidade, resumo, operador, detalhes)
  VALUES ('admin_exec_ddl', 'database', COALESCE(p_description, 'Migração/DDL via MCP'), v_actor,
          jsonb_build_object('sql', p_sql, 'description', p_description));
  EXECUTE p_sql;
  RETURN 'ok';
END;
$function$;

CREATE OR REPLACE FUNCTION public.admin_exec_sql(p_sql text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_result jsonb;
  v_actor text;
BEGIN
  IF COALESCE(auth.role(),'') <> 'service_role' THEN
    RAISE EXCEPTION 'Acesso negado: função disponível apenas pelo servidor' USING ERRCODE='42501';
  END IF;
  v_actor := COALESCE(NULLIF(current_setting('request.headers', true),'')::json ->> 'x-iam-actor', 'servidor');
  INSERT INTO public.auditoria(acao, entidade, resumo, operador, detalhes)
  VALUES ('admin_exec_sql', 'database', 'Execução SQL via MCP', v_actor, jsonb_build_object('sql', p_sql));
  EXECUTE 'SELECT COALESCE(jsonb_agg(row_to_json(t)), ''[]''::jsonb) FROM (' || p_sql || ') t' INTO v_result;
  RETURN v_result;
END;
$function$;

REVOKE EXECUTE ON FUNCTION public.admin_exec_ddl(text, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.admin_exec_sql(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.admin_exec_ddl(text, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.admin_exec_sql(text) TO service_role;