CREATE OR REPLACE FUNCTION public.iam_change_backup_trigger()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  v_old jsonb;
  v_new jsonb;
  v_record_id text;
  v_correlation text;
  v_noise text[] := ARRAY['updated_at','ultima_sync','synced_at','ultimo_sync','ultima_importacao_id'];
begin
  if tg_op = 'DELETE' then
    v_old := to_jsonb(old);
    v_new := null;
    v_record_id := coalesce(old.id::text, v_old->>'id');
  elsif tg_op = 'UPDATE' then
    v_old := to_jsonb(old);
    v_new := to_jsonb(new);
    v_record_id := coalesce(new.id::text, old.id::text, v_new->>'id', v_old->>'id');
    -- sincronização que só tocou marcadores de data não é alteração: não gera cópia
    if (v_old - v_noise) = (v_new - v_noise) then
      return new;
    end if;
  else
    v_old := null;
    v_new := to_jsonb(new);
    v_record_id := coalesce(new.id::text, v_new->>'id');
  end if;

  v_correlation := coalesce(v_new->>'correlation_id', v_old->>'correlation_id');

  insert into public.iam_change_backups(table_name, record_id, operation, actor, correlation_id, old_data, new_data, reason)
  values (tg_table_name, v_record_id, tg_op, public.iam_backup_actor(), v_correlation, v_old, v_new, 'Backup automático pré/pós alteração IAM; retenção 45 dias');

  if tg_op = 'DELETE' then
    return old;
  end if;
  return new;
end;
$function$;

CREATE OR REPLACE FUNCTION public.colab_quarentena_dedupe()
 RETURNS trigger
 LANGUAGE plpgsql
 SET search_path TO 'public'
AS $function$
DECLARE v_key text := COALESCE(NEW.colaborador_id::text, NULLIF(NEW.matricula,''), NULLIF(NEW.email,''), NEW.nome); v_id uuid; v_status text;
BEGIN
  IF v_key IS NULL OR COALESCE(NEW.status,'pendente') <> 'pendente' THEN RETURN NEW; END IF;
  SELECT q.id, q.status INTO v_id, v_status FROM public.colab_quarentena q
   WHERE q.motivo = NEW.motivo AND q.status IN ('pendente','descartado')
     AND COALESCE(q.colaborador_id::text, NULLIF(q.matricula,''), NULLIF(q.email,''), q.nome) = v_key
   ORDER BY (q.status='pendente') DESC, q.created_at DESC LIMIT 1;
  IF v_id IS NULL THEN RETURN NEW; END IF;
  IF v_status = 'pendente' THEN
    UPDATE public.colab_quarentena SET import_job_id = NEW.import_job_id, dados = NEW.dados, detalhe = NEW.detalhe WHERE id = v_id;
  ELSE
    UPDATE public.colab_quarentena SET import_job_id = NEW.import_job_id WHERE id = v_id;
  END IF;
  RETURN NULL;
END $function$;

DROP TRIGGER IF EXISTS trg_colab_quarentena_dedupe ON public.colab_quarentena;
CREATE TRIGGER trg_colab_quarentena_dedupe BEFORE INSERT ON public.colab_quarentena FOR EACH ROW EXECUTE FUNCTION public.colab_quarentena_dedupe();
CREATE INDEX IF NOT EXISTS colab_quarentena_dedupe_idx ON public.colab_quarentena (motivo, status, colaborador_id, matricula);