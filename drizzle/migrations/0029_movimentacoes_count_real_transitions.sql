CREATE OR REPLACE FUNCTION public.movimentacao_registrar(p_tipo_pessoa text, p_id uuid, p_tipo text, p_origem text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF COALESCE(current_setting('origo.skip_movimentacao', true), '') = 'on' THEN RETURN; END IF;
  -- Os triggers só chamam em transição real de situação; aqui só evitamos repetir
  -- o mesmo movimento da mesma pessoa no mesmo dia (horário de São Paulo).
  IF EXISTS (
    SELECT 1 FROM public.movimentacoes_usuarios m
     WHERE m.pessoa_tipo = p_tipo_pessoa AND m.pessoa_id = p_id AND m.tipo = p_tipo
       AND (m.ocorrido_em AT TIME ZONE 'America/Sao_Paulo')::date = (now() AT TIME ZONE 'America/Sao_Paulo')::date
  ) THEN RETURN; END IF;
  INSERT INTO public.movimentacoes_usuarios (pessoa_tipo, pessoa_id, tipo, origem, registrado_por)
  VALUES (p_tipo_pessoa, p_id, p_tipo, p_origem, public.iam_backup_actor());
END $function$;

REVOKE ALL ON FUNCTION public.movimentacao_registrar(text, uuid, text, text) FROM PUBLIC, anon, authenticated;

-- Saídas históricas falsas: pessoa segue ativa/férias/afastada e o último registro é uma saída
-- vinda da importação antiga do RH (férias, afastamento ou importação desfeita).
DELETE FROM public.movimentacoes_usuarios m
USING public.colaboradores c
WHERE m.pessoa_tipo = 'colaborador' AND m.pessoa_id = c.id AND m.tipo = 'saida'
  AND m.origem = 'evento_jml:importacao_csv'
  AND c.status::text IN ('ativo','ferias','afastado')
  AND NOT EXISTS (SELECT 1 FROM public.movimentacoes_usuarios m2
                   WHERE m2.pessoa_tipo = m.pessoa_tipo AND m2.pessoa_id = m.pessoa_id AND m2.ocorrido_em > m.ocorrido_em);