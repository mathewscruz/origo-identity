import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { adminExec } from "../supabase-client";
import { z } from "zod";


export default defineTool({
  name: "run_admin_sql",
  title: "Executar SQL admin",
  description:
    "Executa uma consulta SELECT arbitrária no banco Postgres do Órigo, retornando as linhas em JSON. Requer papel platform_admin do usuário conectado. Toda execução é gravada na tabela auditoria automaticamente. Use com cautela — não há sandbox.",
  inputSchema: {
    sql: z.string().min(1).describe("SQL a executar. Deve ser uma expressão que retorne linhas (SELECT ... ou CTE terminando em SELECT)."),
  },
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: false, openWorldHint: false },
  handler: async ({ sql }, ctx) => {
    if (!ctx.isAuthenticated()) return { content: [{ type: "text", text: "Não autenticado" }], isError: true };
    const { data, error } = await adminExec(ctx, "admin_exec_sql", { p_sql: sql });
    if (error) return { content: [{ type: "text", text: error.message }], isError: true };
    return {
      content: [{ type: "text", text: JSON.stringify(data) }],
      structuredContent: { rows: data },
    };
  },
});
