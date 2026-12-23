export type ReviewRow = Record<string, any>;
export type DecisionExportRow = Record<string, string>;
export type ExecutionExportRow = Record<string, string>;

export const CMS_SSO_NOTE = "O CMS é integrado ao SSO da Microsoft. Sempre que um usuário é desligado, o acesso ao CMS é automaticamente desabilitado em decorrência do desligamento da identidade Microsoft.";

export function reviewNotes(applicationName?: string | null): string[] {
  return applicationName?.trim().toUpperCase() === "CMS" ? [CMS_SSO_NOTE] : [];
}

const ACTION_LABELS: Record<string, string> = {
  create: "Criar conta (AD)", create_if_not_exists: "Criar conta (AD, se não existir)",
  disable: "Desabilitar conta (AD)", disable_ad: "Desabilitar conta (AD)", disable_entra: "Desabilitar conta (Entra)",
  enable_entra: "Reabilitar conta (Entra)", remove_group: "Remover de grupo", remove_license: "Remover licença",
  remove_app: "Remover aplicação", remove_sharepoint: "Remover SharePoint", disable_user_app: "Desabilitar em app externo",
  manual_revoke_task: "Retirar acesso manual", enable_litigation_hold: "Ativar Litigation Hold",
  send_password_teams: "Enviar senha pelo Teams", reply_ticket: "Responder chamado",
};
const STATUS_LABELS: Record<string, string> = {
  waiting_approval: "Aguardando aprovação", pending: "Pendente", processing: "Executando", success: "Concluído",
  failed: "Falhou", cancelled: "Cancelado", rejected: "Recusado",
};
const ORIGIN_LABELS: Record<string, string> = {
  cargo: "Cargo", manual: "Manual", excecao: "Exceção", reativacao: "Reativação",
  manual_individual: "Manual (direto)", entra_sync: "Sincronização Entra", terceiro: "Responsável",
};

export function humanLabel(value?: string | null, labels: Record<string, string> = {}): string {
  if (!value) return "—";
  if (labels[value]) return labels[value];
  return value.replace(/[_-]+/g, " ").replace(/^./, (letter) => letter.toUpperCase());
}

export function formatDateTime(value?: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(date);
}

export function formatDate(value?: string | null): string {
  if (!value) return "—";
  const parts = String(value).slice(0, 10).split("-");
  return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : String(value);
}

export function distinctPeople(items: ReviewRow[]): number {
  return new Set(items.map((item) => item.colaborador_id
    ? `c:${item.colaborador_id}`
    : item.terceiro_id ? `t:${item.terceiro_id}` : `n:${String(item.colaborador_nome || "—").trim().toLowerCase()}`)).size;
}

export function buildDecisionRows(items: ReviewRow[], isTerceiros: boolean): DecisionExportRow[] {
  return items.map((item) => ({
    "Pessoa": item.colaborador_nome || "—",
    "Categoria": item.terceiro_id || item.tipo === "terceiro" ? "Terceiro" : "Colaborador",
    "Cargo / empresa": item.cargo_nome || "—",
    "Área / revalidação": item.area_nome || "—",
    "Perfil / recurso": item.recurso_nome || item.perfil_nome || "—",
    "Tipo de acesso": item.tipo === "terceiro" ? "Acesso de terceiro" : item.tipo === "individual" ? "Acesso direto" : "Perfil de acesso",
    "Origem": humanLabel(item.origem, ORIGIN_LABELS),
    "Decisão": item.decisao === "manter" ? "Manter" : item.decisao === "revogar" ? (isTerceiros ? "Desligar" : "Revogar") : "Sem decisão",
    "Decidido por": item.decidido_por || "—",
    "Decidido em": formatDateTime(item.decidido_em),
    "Enviado ao agente em": formatDateTime(item.executado_em),
  }));
}

export function buildExecutionRows(items: ReviewRow[]): ExecutionExportRow[] {
  return items.map((item) => ({
    "Ação": humanLabel(item.action_type, ACTION_LABELS),
    "Conta": item.target_identity || "—",
    "Recurso": item.payload_json?.groupName || item.payload_json?.licenseName || item.payload_json?.appName || item.payload_json?.siteName || item.resource_key || "—",
    "Status": humanLabel(item.status, STATUS_LABELS),
    "Resultado": [item.error_code ? `[${item.error_code}]` : "", item.result_message || ""].filter(Boolean).join(" ") || "—",
    "Processado em": formatDateTime(item.processed_at),
  }));
}

export function reviewSummary(review: ReviewRow, items: ReviewRow[], execution: ReviewRow[], generatedBy: string, generatedAt: string, applicationName?: string | null) {
  const isTerceiros = review.tipo === "terceiros";
  const open = execution.filter((item) => ["waiting_approval", "pending", "processing"].includes(item.status)).length;
  return {
    "Campanha": review.nome || "—",
    "ID da campanha": review.id,
    "Tipo": isTerceiros ? "Revalidação de terceiros" : review.tipo === "gestor" ? "Revisão por gestor" : "Revisão por aplicação",
    "Aplicação": applicationName || "—",
    "Responsável": review.owner_email || review.responsavel || "—",
    "Status": review.status === "em_andamento" ? "Em andamento" : review.status === "concluida" ? "Concluída" : "Cancelada",
    "Criado por": "IAM",
    "Encerrada por": review.concluida_por || "—",
    "Data de início": formatDate(review.data_inicio),
    "Prazo": formatDate(review.data_fim),
    "Concluída em": formatDateTime(review.concluida_em),
    "Pessoas": distinctPeople(items),
    "Itens de acesso": items.length,
    "Mantidos": items.filter((item) => item.decisao === "manter").length,
    [isTerceiros ? "Desligados" : "Revogados"]: items.filter((item) => item.decisao === "revogar").length,
    "Sem decisão": items.filter((item) => !item.decisao).length,
    "Ações do Hermes": execution.length,
    "Execuções concluídas": execution.filter((item) => item.status === "success").length,
    "Execuções pendentes": open,
    "Execuções com falha": execution.filter((item) => item.status === "failed").length,
    "Execuções canceladas / recusadas": execution.filter((item) => ["cancelled", "rejected"].includes(item.status)).length,
    "Gerado por": generatedBy,
    "Gerado em": formatDateTime(generatedAt),
  };
}

export function safeFilename(name: string, extension: string, generatedAt: string): string {
  const slug = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70) || "revisao";
  return `revisao-${slug}-${generatedAt.slice(0, 10)}.${extension}`;
}
