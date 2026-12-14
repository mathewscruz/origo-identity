import { createClient } from "@supabase/supabase-js";
import type { ToolContext } from "@lovable.dev/mcp-js";

const FALLBACK_SUPABASE_URL = 'https://jobopjhhxgcfanlhzlkc.supabase.co';
const FALLBACK_SUPABASE_PUBLISHABLE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpvYm9wamhoeGdjZmFubGh6bGtjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzM3NzMyMTcsImV4cCI6MjA4OTM0OTIxN30.Hj5rhgW0U4XfbkjTGO9swcQhlP25ArfX1lbzKOum7QQ';

type RuntimeEnv = Record<string, string | undefined>;

function runtimeEnv(): RuntimeEnv {
  const metaEnv = ((import.meta as unknown as { env?: RuntimeEnv }).env ?? {}) as RuntimeEnv;
  const denoEnv = (globalThis as unknown as { Deno?: { env?: { get?: (name: string) => string | undefined } } }).Deno?.env;
  return {
    ...metaEnv,
    SUPABASE_URL: metaEnv.SUPABASE_URL ?? denoEnv?.get?.("SUPABASE_URL"),
    SUPABASE_PUBLISHABLE_KEY: metaEnv.SUPABASE_PUBLISHABLE_KEY ?? denoEnv?.get?.("SUPABASE_PUBLISHABLE_KEY"),
  };
}

export function getSupabaseConfig() {
  const env = runtimeEnv();
  const supabaseUrl = env.VITE_SUPABASE_URL ?? env.SUPABASE_URL ?? FALLBACK_SUPABASE_URL;
  const supabasePublishableKey =
    env.VITE_SUPABASE_PUBLISHABLE_KEY ?? env.SUPABASE_PUBLISHABLE_KEY ?? FALLBACK_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabasePublishableKey) {
    throw new Error("Supabase environment is not configured for MCP tools");
  }
  return { supabaseUrl, supabasePublishableKey };
}

export function sb(ctx: ToolContext) {
  const { supabaseUrl, supabasePublishableKey } = getSupabaseConfig();
  return createClient(supabaseUrl, supabasePublishableKey, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

type AdminResult = { data: unknown; error: { message: string } | null };

/**
 * Executa uma função administrativa do banco somente pelo servidor.
 * O token do chamador é validado, o papel platform_admin é conferido com a chave de serviço
 * e só então a função é chamada; ela não aceita mais chamadas feitas com o token do usuário.
 */
export async function adminExec(ctx: ToolContext, fn: "admin_exec_sql" | "admin_exec_ddl", args: Record<string, unknown>): Promise<AdminResult> {
  const { supabaseUrl } = getSupabaseConfig();
  const denoEnv = (globalThis as unknown as { Deno?: { env?: { get?: (name: string) => string | undefined } } }).Deno?.env;
  const serviceKey = denoEnv?.get?.("SUPABASE_SERVICE_ROLE_KEY");
  if (!serviceKey) return { data: null, error: { message: "Ferramenta administrativa disponível apenas no servidor" } };

  const { data: userData, error: userError } = await sb(ctx).auth.getUser(ctx.getToken());
  const user = userData?.user;
  if (userError || !user?.id) return { data: null, error: { message: "Não autenticado" } };

  const service = createClient(supabaseUrl, serviceKey, {
    global: { headers: { "x-iam-actor": (user.email ?? user.id).replace(/[^\w.@+-]/g, "") } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: isAdmin, error: roleError } = await service.rpc("is_platform_admin", { _user_id: user.id });
  if (roleError) return { data: null, error: { message: roleError.message } };
  if (isAdmin !== true) return { data: null, error: { message: "Acesso negado: requer papel platform_admin" } };

  const { data, error } = await service.rpc(fn, args);
  return { data, error: error ? { message: error.message } : null };
}
