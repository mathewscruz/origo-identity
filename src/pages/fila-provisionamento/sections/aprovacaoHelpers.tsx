import { Badge } from "@/components/ui/badge";
import { AlertTriangle } from "lucide-react";
import { useResourceNameResolver } from "@/lib/resourceNames";
import { QUEUE_ACTION_LABELS } from "@/lib/queueLabels";

/** Classificação, contexto e resumo dos itens da aba de aprovação (separado da tela para leitura). */
export const actionLabels: Record<string, string> = { ...QUEUE_ACTION_LABELS, enable: "Habilitar (AD)", sync_status_from_ad: "Sincronizar status ← AD" };

export function actionColor(action: string): string {
  if (action.startsWith("disable") || action.startsWith("remove") || action.startsWith("delete")) return "bg-red-100 text-red-800 border-red-200";
  if (action.startsWith("enable") || action.startsWith("create") || action.startsWith("assign")) return "bg-emerald-100 text-emerald-800 border-emerald-200";
  if (action === "sync_status_from_ad") return "bg-amber-100 text-amber-800 border-amber-200";
  return "bg-blue-100 text-blue-800 border-blue-200";
}

export const NOISY_KEYS = new Set(["rule", "scope", "changed_fields", "matched_ad", "colaboradores", "group_key"]);
export const NICE_KEYS = ["reason", "status_anterior", "status_novo", "target_status", "groupName", "licenseName", "skuPartNumber", "appName", "displayName", "mail", "dn"];

export function summarizePayload(p: any): string {
  if (!p || typeof p !== "object") return "—";
  if (p.displayName || p.mail) return `${p.displayName || ""}${p.mail ? ` <${p.mail}>` : ""}`.trim();
  if (p.groupName) return p.groupName;
  if (p.licenseName || p.skuPartNumber) return p.licenseName || p.skuPartNumber;
  if (p.appName) return p.appName;
  const pairs = NICE_KEYS.filter((k) => p[k] !== undefined && p[k] !== null).map((k) => `${k}: ${p[k]}`);
  if (pairs.length) return pairs.slice(0, 3).join(" · ");
  return Object.keys(p).filter((k) => !NOISY_KEYS.has(k)).slice(0, 3).join(", ") || "—";
}

// ── Classificação de ações ─────────────────────────────────────────────
export function isDestructive(action: string): boolean {
  return action.startsWith("disable") || action.startsWith("remove") || action.startsWith("delete");
}
export function isAdditive(action: string): boolean {
  return action.startsWith("create") || action.startsWith("assign") || action.startsWith("enable");
}
export function actionScope(action: string): "AD" | "Entra" | "App externo" | "IAM" {
  if (action.endsWith("_user_app")) return "App externo";
  if (action === "create" || action === "create_if_not_exists" || action === "update" || action === "disable" || action === "enable" || action === "delete" || action === "sync_status_from_ad") return "AD";
  if (action.includes("entra") || action.startsWith("assign_") || action.startsWith("remove_")) return "Entra";
  return "IAM";
}
export function isCritical(item: any): boolean {
  const a = item.action_type as string;
  const p = item.payload_json || {};
  if (isDestructive(a) || a === "review_orphan_entra" || p.reason === "status_divergence") return true;
  if (a === "sync_status_from_ad") return true;
  return false;
}
export function rowTone(item: any): string {
  const a = item.action_type as string;
  const p = item.payload_json || {};
  if (isDestructive(a)) return "bg-red-50/40 hover:bg-red-50/70 dark:bg-red-950/10";
  if (a === "review_orphan_entra" || p.reason === "status_divergence") return "bg-amber-50/40 hover:bg-amber-50/70 dark:bg-amber-950/10";
  if (a === "sync_status_from_ad") {
    const t = String(p.target_status || p.status_novo || "").toLowerCase();
    if (t === "inativo" || t === "desligado") return "bg-amber-50/40 hover:bg-amber-50/70 dark:bg-amber-950/10";
  }
  return "";
}


// Mini-badges de contexto (escopo + motivo/origem)
export function contextBadges(item: any): { label: string; tone: string }[] {
  const p = item.payload_json || {};
  const a = item.action_type as string;
  const req = (item.requested_by || "").toLowerCase();
  const out: { label: string; tone: string }[] = [];

  const scope = actionScope(a);
  const scopeTone =
    scope === "AD" ? "bg-slate-100 text-slate-700 border-slate-200"
    : scope === "Entra" ? "bg-indigo-100 text-indigo-800 border-indigo-200"
    : scope === "App externo" ? "bg-violet-100 text-violet-800 border-violet-200"
    : "bg-muted text-muted-foreground";
  out.push({ label: scope, tone: scopeTone });

  const reason = String(p.reason || "").toLowerCase();
  if (reason === "leaver" || req.includes("leaver")) out.push({ label: "Leaver", tone: "bg-red-100 text-red-800 border-red-200" });
  else if (reason === "pre_leaver" || reason === "pre-leaver" || req.includes("pre_leaver")) out.push({ label: "Pré-desligamento", tone: "bg-orange-100 text-orange-800 border-orange-200" });
  else if (req === "origo_agent_ad_status_reconcile") out.push({ label: "Agente AD", tone: "bg-blue-100 text-blue-800 border-blue-200" });
  else if (req.includes("reconcile") || reason === "orphan_approved") out.push({ label: "Reconciliação", tone: "bg-blue-100 text-blue-800 border-blue-200" });
  else if (req.includes("jml")) out.push({ label: "JML", tone: "bg-emerald-100 text-emerald-800 border-emerald-200" });
  else if (req.includes("manual") || req.includes("user:")) out.push({ label: "Manual", tone: "bg-muted text-muted-foreground" });
  return out;
}

// Renderiza o "por quê" da ação — para decisão sem clicar
export function DivergenceCell({ item }: { item: any }) {
  const resolveName = useResourceNameResolver();
  const p = item.payload_json || {};
  const a = item.action_type as string;
  const resourceName = resolveName(item, "—");

  // 1) Divergência de status base ↔ Entra
  if (p.reason === "status_divergence") {
    const entra = p.entra_account_enabled === false ? "desabilitado" : "habilitado";
    const base = String(p.colab_status ?? "?");
    const willDo = a.startsWith("enable") ? { text: "→ Habilitar", tone: "text-emerald-700" }
      : a.startsWith("disable") ? { text: "→ Desabilitar", tone: "text-red-700" }
      : a === "sync_status_from_ad" ? { text: "→ Sincronizar status do AD", tone: "text-muted-foreground" }
      : { text: `→ ${actionLabels[a] || a}`, tone: "text-muted-foreground" };
    return (
      <div className="flex flex-col gap-0.5">
        <Badge variant="outline" className="text-xs bg-amber-100 text-amber-800 border-amber-200 w-fit">
          <AlertTriangle className="h-3 w-3 mr-1" /> Status divergente
        </Badge>
        <span className="text-xs">Base: <strong>{base}</strong> · Entra: <strong>{entra}</strong> <span className={willDo.tone}>{willDo.text}</span></span>
      </div>
    );
  }

  // 1b) Sync status a partir do AD (agente reconciliador)
  if (a === "sync_status_from_ad") {
    const iam = String(p.iam_status ?? p.status_anterior ?? "?").toLowerCase();
    const ad = String(p.ad_status ?? "?").toLowerCase();
    const target = String(p.target_status ?? p.status_novo ?? "?").toLowerCase();
    const tone = (v: string) => v === "ativo" ? "text-emerald-700" : v === "inativo" || v === "desligado" ? "text-red-700" : "text-muted-foreground";
    const colabs: any[] = Array.isArray(p.colaboradores) ? p.colaboradores : [];
    const c0 = colabs[0];
    const extra = colabs.length > 1 ? ` +${colabs.length - 1} duplicado(s)` : "";
    const dn: string = p.matched_ad?.[0]?.dn || "";
    const ouMatch = dn.match(/OU=([^,]+)/i);
    const ou = ouMatch ? ouMatch[1] : null;
    const ouCritical = ou && /bloquead|disabled/i.test(ou);
    return (
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="outline" className="text-xs bg-amber-100 text-amber-800 border-amber-200 w-fit">
            <AlertTriangle className="h-3 w-3 mr-1" /> Status divergente
          </Badge>
          <span className="text-xs">
            Base IAM: <strong className={tone(iam)}>{iam}</strong>
            {" ≠ "}
            AD: <strong className={tone(ad)}>{ad}</strong>
            {" → aplicar: "}
            <strong className={tone(target)}>{target}</strong>
          </span>
        </div>
        {c0 && (
          <span className="text-xs text-muted-foreground">
            {c0.nome}{c0.matricula ? ` · mat. ${c0.matricula}` : ""}{c0.origem ? ` · ${String(c0.origem).toUpperCase()}` : ""}{extra}
          </span>
        )}
        {ou && (
          ouCritical ? (
            <Badge variant="outline" className="text-[10px] py-0 px-1.5 bg-red-100 text-red-800 border-red-200 w-fit">OU: {ou}</Badge>
          ) : (
            <span className="text-[11px] text-muted-foreground">OU: {ou}</span>
          )
        )}
      </div>
    );
  }

  // 2) Conta órfã
  if (a === "review_orphan_entra") {
    const created = p.createdDateTime ? new Date(p.createdDateTime).toLocaleDateString("pt-BR") : null;
    return (
      <div className="flex flex-col gap-0.5">
        <Badge variant="outline" className="text-xs bg-blue-100 text-blue-800 border-blue-200 w-fit">Conta órfã no Entra</Badge>
        <span className="text-xs text-muted-foreground">Sem match na base{created ? ` · criada em ${created}` : ""}</span>
      </div>
    );
  }

  // 3) Grupos
  if (a === "assign_group" || a === "remove_group") {
    const sign = a === "assign_group" ? "+" : "−";
    const tone = a === "assign_group" ? "text-emerald-700" : "text-red-700";
    return <span className="text-xs"><span className={`font-semibold ${tone}`}>{sign}</span> grupo: <strong>{resourceName}</strong></span>;
  }

  // 4) Licenças
  if (a === "assign_license" || a === "remove_license") {
    const sign = a === "assign_license" ? "+" : "−";
    const tone = a === "assign_license" ? "text-emerald-700" : "text-red-700";
    return <span className="text-xs"><span className={`font-semibold ${tone}`}>{sign}</span> licença: <strong>{resourceName}</strong></span>;
  }

  // 5) Apps
  if (a === "assign_app" || a === "remove_app" || a.endsWith("_user_app")) {
    const verb = a === "assign_app" ? "Atribuir" : a === "remove_app" ? "Remover" : a.startsWith("create") ? "Criar em" : a.startsWith("update") ? "Atualizar em" : a.startsWith("disable") ? "Desabilitar em" : "Excluir em";
    return <span className="text-xs">{verb} <strong>{resourceName !== "—" ? resourceName : "app externo"}</strong></span>;
  }

  // 6) Criação
  if (a === "create" || a === "create_if_not_exists") {
    const who = p.displayName || p.mail || item.target_identity || "—";
    return <span className="text-xs">Criar <strong>{who}</strong></span>;
  }

  // 7) Update — listar campos alterados
  if (a === "update" || a === "update_entra") {
    const ignore = new Set(["userPrincipalName", "mail", "samAccountName", "id", "entra_id", "displayName"]);
    const fields = Object.keys(p).filter((k) => !ignore.has(k) && p[k] !== null && p[k] !== undefined);
    return <span className="text-xs">Alterar: <strong>{fields.slice(0, 4).join(", ") || "—"}</strong>{fields.length > 4 ? ` +${fields.length - 4}` : ""}</span>;
  }

  // 8) Disable — mostrar motivo
  if (a === "disable" || a === "disable_entra") {
    const reason = p.reason ? String(p.reason).replace(/_/g, " ") : null;
    return (
      <div className="flex flex-col gap-0.5">
        <Badge variant="outline" className="text-xs bg-red-100 text-red-800 border-red-200 w-fit">
          <AlertTriangle className="h-3 w-3 mr-1" /> Desabilitar
        </Badge>
        {reason && <span className="text-xs text-muted-foreground">Motivo: {reason}</span>}
      </div>
    );
  }

  return <span className="text-xs text-muted-foreground">{summarizePayload(p)}</span>;
}
