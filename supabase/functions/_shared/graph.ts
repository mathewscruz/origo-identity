// Helpers compartilhados do Microsoft Graph (token, resolução de identidade,
// índice de usuários) — usados por reconcile-identities, sync-user-access e
// pelos sync-*. Matching é ESTRITO: e-mail/UPN/proxy, SAM ou employeeId exatos;
// qualquer ambiguidade retorna "ambiguous" em vez de escolher um candidato.

export const GRAPH = "https://graph.microsoft.com/v1.0";

export interface GraphUser {
  id: string;
  displayName?: string;
  givenName?: string;
  surname?: string;
  mail?: string | null;
  userPrincipalName?: string;
  onPremisesSamAccountName?: string | null;
  onPremisesSyncEnabled?: boolean | null;
  employeeId?: string | null;
  otherMails?: string[];
  proxyAddresses?: string[];
  accountEnabled?: boolean;
  createdDateTime?: string;
}

export async function getGraphToken(): Promise<string> {
  // via globalThis: este arquivo também é compilado pelos testes do painel, onde `Deno` não existe
  const envGet = (k: string): string | undefined => (globalThis as { Deno?: { env: { get(key: string): string | undefined } } }).Deno?.env.get(k);
  const tenantId = envGet("AZURE_TENANT_ID");
  const clientId = envGet("AZURE_CLIENT_ID");
  const clientSecret = envGet("AZURE_CLIENT_SECRET");
  if (!tenantId || !clientId || !clientSecret) throw new Error("Credenciais Azure não configuradas (AZURE_TENANT_ID/CLIENT_ID/CLIENT_SECRET)");
  const res = await fetch(`https://login.microsoftonline.com/${tenantId}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: clientId, client_secret: clientSecret,
      scope: "https://graph.microsoft.com/.default", grant_type: "client_credentials",
    }),
  });
  if (!res.ok) throw new Error(`Azure auth failed (${res.status}): ${(await res.text()).slice(0, 300)}`);
  const { access_token } = await res.json();
  return access_token;
}

export function graphHeaders(token: string): Record<string, string> {
  return { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
}

export function normalizeIdentifier(value: unknown): string {
  return String(value || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
}

const NAME_STOP = new Set(["da", "de", "do", "das", "dos", "e"]);
const nameTokens = (v: unknown) => normalizeIdentifier(v).replace(/[^a-z0-9 ]/g, " ").split(/\s+/).filter((w) => w && !NAME_STOP.has(w));

/** Mesma pessoa pelo nome: primeiro nome igual e todos os nomes de um contidos no outro (aceita iniciais).
 *  Sem nome de um dos lados → não é possível afirmar divergência (retorna true). */
export function namesCompatible(a: unknown, b: unknown): boolean {
  const ta = nameTokens(a), tb = nameTokens(b);
  if (!ta.length || !tb.length) return true;
  if (ta[0] !== tb[0]) return false;
  const inc = (sh: string[], lo: string[]) => sh.every((w) => lo.includes(w) || (w.length === 1 && lo.some((x) => x.startsWith(w))));
  return inc(ta, tb) || inc(tb, ta);
}

const emailDomain = (v: unknown) => normalizeIdentifier(v).split("@").pop() || "";

/** A conta Entra é desta pessoa? Rejeita quando o e-mail do cadastro difere do UPN/mail da conta E
 *  (o nome não bate OU o domínio difere OU é convidado #EXT#). Evita herdar a conta de quem
 *  reaproveitou matrícula/login (homônimos, contas de loja usr.*, convidados, admin@). */
export function accountBelongsTo(identity: { nome?: string | null; email?: string | null }, u: GraphUser): boolean {
  const mail = normalizeIdentifier(identity.email);
  const upn = normalizeIdentifier(u.userPrincipalName);
  const own = new Set([upn, normalizeIdentifier(u.mail), ...(u.proxyAddresses || []).map((x) => normalizeIdentifier(String(x || "").replace(/^smtp:/i, "")))]);
  if (mail && own.has(mail)) return true;
  if (!namesCompatible(identity.nome, u.displayName)) return false;
  if (mail && (upn.includes("#ext#") || emailDomain(upn) !== emailDomain(mail))) return false;
  return true;
}

export type ResolveResult =
  | { status: "found"; userId: string; resolvedBy: string; user: GraphUser }
  | { status: "not_found"; resolvedBy: string }
  | { status: "ambiguous"; resolvedBy: string; candidates: string[] };

/**
 * Resolve um usuário no Entra ID de forma estrita, na ordem: entra_id (objectId),
 * e-mail/UPN exato, SAM exato. Mais de um resultado ⇒ "ambiguous" (nunca escolhe).
 */
export async function resolveEntraUser(
  token: string,
  identity: { entraId?: string | null; email?: string | null; sam?: string | null },
): Promise<ResolveResult> {
  const headers = graphHeaders(token);
  const select = "$select=id,displayName,mail,userPrincipalName,onPremisesSamAccountName,accountEnabled,onPremisesSyncEnabled";

  if (identity.entraId) {
    const res = await fetch(`${GRAPH}/users/${encodeURIComponent(identity.entraId)}?${select}`, { headers });
    if (res.ok) {
      const u = await res.json() as GraphUser;
      return { status: "found", userId: u.id, resolvedBy: `entra_id:${identity.entraId}`, user: u };
    }
    if (res.status !== 404) console.warn(`[resolveEntraUser] by id ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }

  if (identity.email) {
    const safe = identity.email.replace(/'/g, "''");
    const res = await fetch(`${GRAPH}/users?$filter=mail eq '${safe}' or userPrincipalName eq '${safe}'&${select}&$top=5`, { headers });
    if (res.ok) {
      const data = await res.json();
      const hits: GraphUser[] = data.value || [];
      if (hits.length === 1) return { status: "found", userId: hits[0].id, resolvedBy: `email:${identity.email}`, user: hits[0] };
      if (hits.length > 1) return { status: "ambiguous", resolvedBy: `email:${identity.email}`, candidates: hits.map((h) => h.userPrincipalName || h.id) };
    } else {
      console.warn(`[resolveEntraUser] by email ${res.status}: ${(await res.text()).slice(0, 200)}`);
    }
  }

  if (identity.sam) {
    const safe = identity.sam.replace(/'/g, "''");
    const res = await fetch(`${GRAPH}/users?$filter=onPremisesSamAccountName eq '${safe}'&${select}&$top=5`, { headers });
    if (res.ok) {
      const data = await res.json();
      const hits: GraphUser[] = data.value || [];
      if (hits.length === 1) return { status: "found", userId: hits[0].id, resolvedBy: `sam:${identity.sam}`, user: hits[0] };
      if (hits.length > 1) return { status: "ambiguous", resolvedBy: `sam:${identity.sam}`, candidates: hits.map((h) => h.userPrincipalName || h.id) };
    }
  }

  return { status: "not_found", resolvedBy: `not_found (entra_id: ${identity.entraId || "-"}, email: ${identity.email || "-"}, sam: ${identity.sam || "-"})` };
}

export async function fetchAllGraphUsers(token: string, onProgress?: (count: number) => Promise<void>): Promise<GraphUser[]> {
  const users: GraphUser[] = [];
  const headers = { ...graphHeaders(token), ConsistencyLevel: "eventual" };
  const select = [
    "id", "displayName", "givenName", "surname", "mail", "userPrincipalName", "onPremisesSamAccountName",
    "onPremisesSyncEnabled", "employeeId", "otherMails", "proxyAddresses", "accountEnabled", "createdDateTime",
  ].join(",");
  let url = `${GRAPH}/users?$select=${select}&$top=999`;
  while (url) {
    const res = await fetch(url, { headers });
    if (!res.ok) throw new Error(`Falha ao baixar usuários do Entra (${res.status}): ${(await res.text()).slice(0, 300)}`);
    const body = await res.json();
    users.push(...(body.value || []));
    if (onProgress) await onProgress(users.length);
    url = body["@odata.nextLink"] || "";
  }
  return users;
}

export interface EntraIndex {
  byId: Map<string, GraphUser>;
  byEmail: Map<string, GraphUser[]>;
  bySam: Map<string, GraphUser[]>;
  byEmployee: Map<string, GraphUser[]>;
}

export function buildEntraIndex(users: GraphUser[]): EntraIndex {
  const add = (m: Map<string, GraphUser[]>, k: string, u: GraphUser) => {
    if (!k) return;
    const cur = m.get(k) || [];
    if (!cur.some((x) => x.id === u.id)) cur.push(u);
    m.set(k, cur);
  };
  const idx: EntraIndex = { byId: new Map(), byEmail: new Map(), bySam: new Map(), byEmployee: new Map() };
  for (const u of users) {
    idx.byId.set(u.id, u);
    const emails = new Set<string>();
    if (u.mail) emails.add(normalizeIdentifier(u.mail));
    if (u.userPrincipalName) emails.add(normalizeIdentifier(u.userPrincipalName));
    for (const o of u.otherMails || []) emails.add(normalizeIdentifier(o));
    for (const p of u.proxyAddresses || []) {
      const cleaned = String(p || "").replace(/^smtp:/i, "");
      if (cleaned) emails.add(normalizeIdentifier(cleaned));
    }
    for (const e of emails) add(idx.byEmail, e, u);
    add(idx.bySam, normalizeIdentifier(u.onPremisesSamAccountName), u);
    add(idx.byEmployee, normalizeIdentifier(u.employeeId), u);
  }
  return idx;
}

export type IndexMatch =
  | { status: "found"; user: GraphUser; matchedBy: string }
  | { status: "ambiguous"; matchedBy: string; candidates: GraphUser[] }
  | { status: "not_found" };

/** Matching estrito contra o índice: entra_id → e-mail(s) → SAM → matrícula.
 *  Toda chave é validada com accountBelongsTo: SAM e employeeId são reaproveitados pelo RH e
 *  apontavam cadastros desligados para a conta de outra pessoa. */
export function matchEntraUser(
  identity: { entra_id?: string | null; email?: string | null; sam_account_name?: string | null; matricula?: string | null; nome?: string | null; extraEmails?: (string | null | undefined)[] },
  idx: EntraIndex,
): IndexMatch {
  const mine = (u: GraphUser) => accountBelongsTo(identity, u);
  if (identity.entra_id && idx.byId.has(identity.entra_id) && mine(idx.byId.get(identity.entra_id)!)) {
    return { status: "found", user: idx.byId.get(identity.entra_id)!, matchedBy: `entra_id:${identity.entra_id}` };
  }
  const emails = [identity.email, ...(identity.extraEmails || [])].map(normalizeIdentifier).filter(Boolean);
  for (const e of emails) {
    const hits = (idx.byEmail.get(e) || []).filter(mine);
    if (hits.length === 1) return { status: "found", user: hits[0], matchedBy: `email:${e}` };
    if (hits.length > 1) return { status: "ambiguous", matchedBy: `email:${e}`, candidates: hits };
  }
  const sam = normalizeIdentifier(identity.sam_account_name);
  if (sam) {
    const hits = (idx.bySam.get(sam) || []).filter(mine);
    if (hits.length === 1) return { status: "found", user: hits[0], matchedBy: `sam:${sam}` };
    if (hits.length > 1) return { status: "ambiguous", matchedBy: `sam:${sam}`, candidates: hits };
  }
  const mat = normalizeIdentifier(identity.matricula);
  if (mat && !mat.startsWith("sem_mat_")) {
    const hits = (idx.byEmployee.get(mat) || []).filter(mine);
    if (hits.length === 1) return { status: "found", user: hits[0], matchedBy: `employeeId:${mat}` };
    if (hits.length > 1) return { status: "ambiguous", matchedBy: `employeeId:${mat}`, candidates: hits };
  }
  return { status: "not_found" };
}
