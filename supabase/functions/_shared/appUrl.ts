/** Endereço oficial do painel. Todo link enviado a pessoas (e-mails, revisões) sai daqui. */
export const OFFICIAL_APP_URL = "https://iam.origoenergia.com.br";

/**
 * Aceita uma substituição (secret SITE_URL) só quando ela é https e não aponta
 * para um endereço da Lovable; qualquer outro valor cai no endereço oficial.
 */
export function resolveAppUrl(candidate?: string | null): string {
  const value = (candidate ?? "").trim().replace(/\/+$/, "");
  if (!value) return OFFICIAL_APP_URL;
  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    const lovable = /(^|\.)(lovable\.app|lovableproject\.com|lovable\.dev)$/.test(host);
    if (url.protocol !== "https:" || lovable) return OFFICIAL_APP_URL;
    return `${url.origin}${url.pathname.replace(/\/+$/, "")}`;
  } catch {
    return OFFICIAL_APP_URL;
  }
}

/** Troca a origem de um link interno recebido de outro chamador pelo endereço oficial. */
export function toOfficialLink(link?: string | null): string {
  const value = (link ?? "").trim();
  if (!value) return APP_URL;
  try {
    const url = new URL(value);
    if (resolveAppUrl(url.origin) === url.origin) return value;
    return `${APP_URL}${url.pathname}${url.search}${url.hash}`;
  } catch {
    return value.startsWith("/") ? `${APP_URL}${value}` : APP_URL;
  }
}

// deno-lint-ignore no-explicit-any
const env = (globalThis as any).Deno?.env;
export const APP_URL = resolveAppUrl(env?.get?.("SITE_URL"));
