CREATE OR REPLACE FUNCTION public.conta_servico_definir_dono_lote(p_ids uuid[], p_dono uuid, p_operador text DEFAULT NULL::text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE v_op text := COALESCE(p_operador,'sistema'); v_nome text; v_email text; v_resp text; v_n integer := 0; r record;
BEGIN
  PERFORM public.iam_assert_operator();
  IF p_ids IS NULL OR array_length(p_ids,1) IS NULL THEN RETURN jsonb_build_object('ok',false,'error','Selecione ao menos uma conta'); END IF;
  IF array_length(p_ids,1) > 200 THEN RETURN jsonb_build_object('ok',false,'error','Selecione no máximo 200 contas por vez'); END IF;
  SELECT nome, email INTO v_nome, v_email FROM colaboradores WHERE id = p_dono AND status = 'ativo';
  IF v_nome IS NULL THEN RETURN jsonb_build_object('ok',false,'error','O dono precisa ser um colaborador ativo'); END IF;
  v_resp := CASE WHEN v_email IS NOT NULL THEN v_nome || ' <' || v_email || '>' ELSE v_nome END;
  FOR r IN SELECT id, nome, terceiro_id FROM contas_servico WHERE id = ANY(p_ids) AND dono_colaborador_id IS DISTINCT FROM p_dono LOOP
    UPDATE contas_servico SET dono_colaborador_id = p_dono WHERE id = r.id;
    IF r.terceiro_id IS NOT NULL THEN
      UPDATE terceiros SET responsavel = v_resp, responsavel_colaborador_id = p_dono WHERE id = r.terceiro_id;
    END IF;
    INSERT INTO auditoria (acao, entidade, entidade_id, operador, resumo)
    VALUES ('conta_servico_atualizada', 'contas_servico', r.id::text, v_op, format('Conta de serviço %s: dono definido como %s', r.nome, v_nome));
    v_n := v_n + 1;
  END LOOP;
  RETURN jsonb_build_object('ok', true, 'atualizadas', v_n, 'dono', v_nome);
END $function$;
REVOKE EXECUTE ON FUNCTION public.conta_servico_definir_dono_lote(uuid[], uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.conta_servico_definir_dono_lote(uuid[], uuid, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.cargo_pessoas_ativas()
 RETURNS TABLE(cargo_id uuid, pessoas integer)
 LANGUAGE sql STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT k.cargo_id, count(*)::integer FROM public.colaboradores k WHERE k.status='ativo' AND k.cargo_id IS NOT NULL GROUP BY k.cargo_id;
$function$;
GRANT EXECUTE ON FUNCTION public.cargo_pessoas_ativas() TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.precisa_de_voce()
 RETURNS jsonb
 LANGUAGE sql STABLE SECURITY INVOKER
 SET search_path TO 'public'
AS $function$
  SELECT jsonb_build_object(
    'aprovacoes', (SELECT count(*) FROM public.iam_queue WHERE status='waiting_approval'),
    'tarefas_manuais', (SELECT count(*) FROM public.iam_queue WHERE status='pending' AND action_type IN ('manual_access_task','manual_revoke_task')),
    'quarentena', (SELECT count(*) FROM public.colab_quarentena WHERE status='pendente'),
    'contas_sem_dono', (SELECT count(*) FROM public.contas_servico WHERE ativo AND dono_colaborador_id IS NULL),
    'parados', (SELECT count(*) FROM public.iam_queue_parados()),
    'falhas', (SELECT count(*) FROM public.iam_queue WHERE status='failed'),
    'excecoes_pendentes', (SELECT count(*) FROM public.excecoes WHERE status='pendente'),
    'revisoes_atrasadas', (SELECT count(*) FROM public.revisoes WHERE status='em_andamento' AND data_fim IS NOT NULL AND data_fim < current_date),
    'cargos_sem_perfil', (public.governance_gaps()->>'cargos_sem_perfil_em_uso')::integer);
$function$;
GRANT EXECUTE ON FUNCTION public.precisa_de_voce() TO authenticated, service_role;