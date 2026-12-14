CREATE OR REPLACE FUNCTION public.iam_queue_group_not_removable()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.status='failed' AND OLD.status IS DISTINCT FROM 'failed' THEN
    IF NEW.action_type='remove_group' AND (
         COALESCE((NEW.payload_json->>'dynamicMembership')::boolean,false)
      OR COALESCE((NEW.payload_json->>'onPremisesSync')::boolean,false)
      OR COALESCE((NEW.payload_json->>'isAssignableToRole')::boolean,false)
      OR COALESCE(NEW.error_code,'') IN ('dynamic_group_managed','on_premises_managed','role_assignable_group','mail_group_not_directly_managed','group_not_removable','group_remove_postcheck_failed')) THEN
      NEW.status:='cancelled';
      NEW.error_code:=COALESCE(NEW.error_code,'group_not_removable');
      NEW.result_message:='Grupo tecnicamente não removível preservado; fluxo continuará. '||COALESCE(NEW.result_message,'');
    ELSIF NEW.action_type='remove_app' AND COALESCE(NEW.error_code,'')='app_remove_postcheck_failed' THEN
      NEW.status:='cancelled';
      NEW.result_message:='Sistema não pôde ser removido; preservado e o desligamento continua. '||COALESCE(NEW.result_message,'');
    ELSIF NEW.action_type='disable_entra' AND COALESCE(NEW.error_code,'')='user_not_found' THEN
      NEW.status:='cancelled';
      NEW.result_message:='Conta não encontrada no Entra ID; considerada já desativada e o desligamento continua. '||COALESCE(NEW.result_message,'');
    END IF;
  END IF;
  RETURN NEW;
END $function$;

CREATE OR REPLACE FUNCTION public.alertas_dedupe()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE v_window interval;
BEGIN
  v_window := CASE WHEN NEW.tipo IN ('licenca_critica','privilegiado_nao_vinculado','privilegiado_excesso','app_connection_failed',
                                     'terceiro_sem_responsavel','agent_offline','agent_stuck_claims','quarentena_decisao','identidade_ambigua')
                   THEN interval '7 days' ELSE interval '24 hours' END;
  IF EXISTS (SELECT 1 FROM public.alertas a
              WHERE a.tipo IS NOT DISTINCT FROM NEW.tipo
                AND a.titulo = NEW.titulo
                AND COALESCE(a.ref_id,'') = COALESCE(NEW.ref_id,'')
                AND a.created_at > now() - v_window) THEN
    RETURN NULL;
  END IF;
  RETURN NEW;
END $function$;

DROP TRIGGER IF EXISTS trg_alertas_dedupe ON public.alertas;
CREATE TRIGGER trg_alertas_dedupe BEFORE INSERT ON public.alertas FOR EACH ROW EXECUTE FUNCTION public.alertas_dedupe();
CREATE INDEX IF NOT EXISTS alertas_dedupe_idx ON public.alertas (tipo, titulo, created_at DESC);

CREATE OR REPLACE FUNCTION public.iam_queue_parados()
 RETURNS TABLE(id uuid, action_type text, target_identity text, created_at timestamptz, motivo text, bloqueador_id uuid, bloqueador_acao text, bloqueador_status text)
 LANGUAGE sql STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT q.id, q.action_type, q.target_identity, q.created_at,
         CASE WHEN b.status='failed' THEN 'passo_anterior_falhou'
              WHEN b.id IS NOT NULL THEN 'aguardando_passo_anterior'
              WHEN q.action_type NOT IN ('create','create_if_not_exists','update','disable','reset_password','disable_entra','enable_entra','update_entra',
                   'assign_license','remove_license','enable_litigation_hold','assign_group','remove_group','assign_app','remove_app','assign_sharepoint',
                   'remove_sharepoint','create_user_app','update_user_app','disable_user_app','delete_user_app') THEN 'hermes_nao_executa'
              ELSE 'sem_tentativa' END,
         b.id, b.action_type, b.status
    FROM public.iam_queue q
    LEFT JOIN LATERAL (
      SELECT x.id, x.action_type, x.status FROM public.iam_queue x
       WHERE q.step_order IS NOT NULL AND x.id<>q.id AND x.step_order IS NOT NULL AND x.step_order<q.step_order
         AND ((q.step_order<80 AND x.step_order<80) OR (q.step_order>=80 AND x.step_order>=80))
         AND x.status IN ('pending','processing','waiting_approval','failed')
         AND x.created_at BETWEEN q.created_at-interval '7 days' AND q.created_at+interval '7 days'
         AND ((q.colaborador_id IS NOT NULL AND x.colaborador_id=q.colaborador_id) OR (q.terceiro_id IS NOT NULL AND x.terceiro_id=q.terceiro_id))
       ORDER BY (x.status='failed') DESC, x.step_order LIMIT 1) b ON true
   WHERE q.status='pending' AND COALESCE(q.claim_attempts,0)=0 AND q.created_at < now()-interval '3 days'
   ORDER BY q.created_at;
$function$;
GRANT EXECUTE ON FUNCTION public.iam_queue_parados() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.alertas_envio_status()
 RETURNS jsonb
 LANGUAGE sql STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'ultimo_envio', (SELECT max(notificado_em) FROM public.alertas),
    'esperando', (SELECT count(*) FROM public.alertas WHERE notificado_em IS NULL AND NOT lido AND severidade::text IN ('aviso','critico') AND created_at >= now()-interval '2 days'),
    'esperando_desde', (SELECT min(created_at) FROM public.alertas WHERE notificado_em IS NULL AND NOT lido AND severidade::text IN ('aviso','critico') AND created_at >= now()-interval '2 days'));
$function$;
GRANT EXECUTE ON FUNCTION public.alertas_envio_status() TO authenticated, service_role;