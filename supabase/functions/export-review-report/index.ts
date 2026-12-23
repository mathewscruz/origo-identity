import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { z } from "npm:zod@3.23.8";
import { requireRole, serviceClient } from "../_shared/auth.ts";
import { buildDecisionRows, buildExecutionRows, reviewNotes, reviewSummary, safeFilename } from "../_shared/reviewExport.ts";
import { generateExcel, generatePdf } from "./generators.ts";

const BodySchema = z.object({ revisao_id: z.string().uuid(), formato: z.enum(["pdf", "xlsx"]) });
const PAGE = 1000;

type PageResult = { data: Record<string, any>[] | null; count: number | null; error: { message: string } | null };
async function fetchAll(fetchPage: (from: number, to: number, count: boolean) => Promise<PageResult>) {
  const first = await fetchPage(0, PAGE - 1, true);
  if (first.error) throw new Error(first.error.message);
  const rows = [...(first.data ?? [])];
  const total = first.count ?? rows.length;
  const requests: Promise<PageResult>[] = [];
  if (rows.length === PAGE) {
    for (let from = PAGE; from < total; from += PAGE) requests.push(fetchPage(from, from + PAGE - 1, false));
  }
  for (const result of await Promise.all(requests)) {
    if (result.error) throw new Error(result.error.message);
    rows.push(...(result.data ?? []));
  }
  if (rows.length < total) throw new Error(`Leitura incompleta: ${rows.length} de ${total} registros.`);
  return rows;
}

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return jsonError("Método não permitido", 405);

  const auth = await requireRole(req, ["admin", "operador", "platform_admin"]);
  if (auth instanceof Response) return auth;
  const parsed = BodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return jsonError("Informe uma campanha válida e o formato PDF ou Excel.", 400);
  const { revisao_id, formato } = parsed.data;

  try {
    const sb = serviceClient();
    const { data: review, error: reviewError } = await sb.from("revisoes").select(
      "id,nome,tipo,status,responsavel,owner_email,aplicacao_id,data_inicio,data_fim,concluida_em,concluida_por,criada_por,total_itens,itens_revisados",
    ).eq("id", revisao_id).maybeSingle();
    if (reviewError) throw new Error(reviewError.message);
    if (!review) return jsonError("Revisão não encontrada.", 404);

    let applicationName: string | null = null;
    if (review.aplicacao_id) {
      const { data: app, error: appError } = await sb.from("aplicacoes").select("nome").eq("id", review.aplicacao_id).maybeSingle();
      if (appError) throw new Error(appError.message);
      applicationName = app?.nome ?? null;
    }

    const items = await fetchAll(async (from, to, withCount) => {
      const result = await sb.from("revisao_itens").select(
        "id,colaborador_id,terceiro_id,colaborador_nome,tipo,cargo_nome,area_nome,recurso_nome,perfil_nome,origem,decisao,decidido_por,decidido_em,executado_em",
        withCount ? { count: "exact" } : undefined,
      ).eq("revisao_id", revisao_id).order("colaborador_nome").order("id").range(from, to);
      return result as PageResult;
    });
    const execution = await fetchAll(async (from, to, withCount) => {
      const result = await sb.from("iam_queue").select(
        "id,action_type,status,target_identity,resource_key,payload_json,result_message,error_code,processed_at,created_at",
        withCount ? { count: "exact" } : undefined,
      ).eq("requested_by", `revisao:${revisao_id}`).order("created_at").order("id").range(from, to);
      return result as PageResult;
    });

    const generatedAt = new Date().toISOString();
    const report = {
      summary: reviewSummary(review, items, execution, auth.email, generatedAt, applicationName),
      decisions: buildDecisionRows(items, review.tipo === "terceiros"),
      execution: buildExecutionRows(execution),
      notes: reviewNotes(applicationName),
    };
    const bytes = formato === "pdf" ? await generatePdf(report) : await generateExcel(report);
    const filename = safeFilename(review.nome, formato, generatedAt);
    const { error: auditError } = await sb.from("auditoria").insert({
      entidade: "revisoes", entidade_id: revisao_id, acao: "exportar_revisao", operador: auth.email,
      resumo: `Resultado da revisão exportado em ${formato === "pdf" ? "PDF" : "Excel"}: ${review.nome}`,
      detalhes: { formato, total_itens: items.length, total_pessoas: report.summary["Pessoas"], total_execucoes: execution.length, nome_arquivo: filename },
    });
    if (auditError) throw new Error(`Não foi possível registrar a exportação: ${auditError.message}`);

    const body = new ArrayBuffer(bytes.length);
    new Uint8Array(body).set(bytes);
    return new Response(body, {
      headers: {
        ...corsHeaders,
        "Content-Type": formato === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${filename}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
        "Content-Length": String(bytes.length),
        "Access-Control-Expose-Headers": "Content-Disposition, Content-Length",
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[export-review-report]", error);
    return jsonError("Não foi possível gerar o relatório completo. Tente novamente.", 500);
  }
});
