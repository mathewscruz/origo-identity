CREATE OR REPLACE FUNCTION public.governance_gaps()
 RETURNS jsonb
 LANGUAGE sql STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  WITH sem AS (
    SELECT c.id, (SELECT count(*) FROM public.colaboradores k WHERE k.cargo_id=c.id AND k.status='ativo') AS pessoas
      FROM public.cargos c
     WHERE NOT EXISTS (SELECT 1 FROM public.cargo_perfis cp WHERE cp.cargo_id=c.id))
  SELECT jsonb_build_object(
    'contas_sem_dono', (SELECT count(*) FROM public.contas_servico WHERE ativo AND dono_colaborador_id IS NULL),
    'cargos_sem_perfil', (SELECT count(*) FROM sem),
    'cargos_sem_perfil_em_uso', (SELECT count(*) FROM sem WHERE pessoas > 0),
    'pessoas_em_cargo_sem_perfil', (SELECT COALESCE(sum(pessoas),0) FROM sem));
$function$;
GRANT EXECUTE ON FUNCTION public.governance_gaps() TO authenticated, service_role;