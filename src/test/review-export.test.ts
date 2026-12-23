import { describe, expect, it } from "vitest";
import { buildDecisionRows, buildExecutionRows, CMS_SSO_NOTE, distinctPeople, reviewNotes, reviewSummary, safeFilename } from "../../supabase/functions/_shared/reviewExport";

const review = {
  id: "rev-1", nome: "Revisão — Aplicação Órigo", tipo: "aplicacao", status: "concluida",
  owner_email: "dono@origoenergia.com.br", criada_por: "admin@origoenergia.com.br",
};
const item = (over: Record<string, unknown> = {}) => ({
  id: crypto.randomUUID(), colaborador_id: "pessoa-1", colaborador_nome: "João da Conceição",
  recurso_nome: "Acesso à Aplicação", tipo: "individual", origem: "manual_individual", decisao: "manter", ...over,
});

describe("relatório de revisão para auditoria", () => {
  it("conta pessoas distintas sem esconder a quantidade de acessos", () => {
    const items = [item(), item({ id: "outro", recurso_nome: "Segundo acesso" }), item({ colaborador_id: "pessoa-2", colaborador_nome: "Ágata Souza" })];
    expect(distinctPeople(items)).toBe(2);
    const summary = reviewSummary(review, items, [], "auditor@origoenergia.com.br", "2026-12-23T12:00:00Z");
    expect(summary["Pessoas"]).toBe(2);
    expect(summary["Itens de acesso"]).toBe(3);
    expect(summary["Mantidos"]).toBe(3);
    expect(summary["Criado por"]).toBe("IAM");
    expect(summary["Gerado por"]).toBe("auditor@origoenergia.com.br");
    expect(summary).not.toHaveProperty("Criada por");
  });

  it("preserva acentos, decisão e origem sem exportar justificativa", () => {
    const [row] = buildDecisionRows([item({ decisao: "revogar", justificativa: "Não atua mais na área", decidido_por: "Gestor Órigo", decidido_em: "2026-12-23T12:00:00Z" })], false);
    expect(row["Pessoa"]).toBe("João da Conceição");
    expect(row["Decisão"]).toBe("Revogar");
    expect(row).not.toHaveProperty("Justificativa");
    expect(JSON.stringify(row)).not.toContain("Não atua mais na área");
    expect(row["Origem"]).toBe("Manual (direto)");
    expect(row["Decidido em"]).toContain("23/12/2026");
  });

  it("usa Desligar nas revalidações de terceiros", () => {
    const [row] = buildDecisionRows([item({ colaborador_id: null, terceiro_id: "t-1", tipo: "terceiro", decisao: "revogar" })], true);
    expect(row["Categoria"]).toBe("Terceiro");
    expect(row["Decisão"]).toBe("Desligar");
  });

  it("inclui resultado e falha da execução sem exportar o payload inteiro", () => {
    const [row] = buildExecutionRows([{ action_type: "remove_group", target_identity: "joao@origoenergia.com.br", payload_json: { groupName: "VPN Órigo", secret: "não exportar" }, status: "failed", error_code: "timeout", result_message: "Sem resposta" }]);
    expect(row["Ação"]).toBe("Remover de grupo");
    expect(row["Recurso"]).toBe("VPN Órigo");
    expect(row["Status"]).toBe("Falhou");
    expect(row["Resultado"]).toBe("[timeout] Sem resposta");
    expect(JSON.stringify(row)).not.toContain("não exportar");
  });

  it("gera nome de arquivo seguro e sem acentos", () => {
    expect(safeFilename("Revisão — Aplicação Órigo", "xlsx", "2026-12-23T12:00:00Z")).toBe("revisao-Revisao-Aplicacao-Origo-2026-12-23.xlsx");
  });

  it("inclui a nota de SSO somente para a aplicação CMS vinculada", () => {
    expect(reviewNotes("CMS")).toEqual([CMS_SSO_NOTE]);
    expect(reviewNotes(" cms ")).toEqual([CMS_SSO_NOTE]);
    expect(reviewNotes("CMS Corporativo")).toEqual([]);
    expect(reviewNotes("Aplicação Órigo")).toEqual([]);
    expect(reviewNotes(null)).toEqual([]);
  });
});
