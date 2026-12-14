import { describe, it, expect } from "vitest";
import { namesCompatible, accountBelongsTo, buildEntraIndex, matchEntraUser, type GraphUser } from "../../supabase/functions/_shared/graph";
import { namesCompatible as csvNamesCompatible } from "../../supabase/functions/_shared/csvColabSync";

const u = (id: string, upn: string, displayName: string, extra: Partial<GraphUser> = {}): GraphUser => ({ id, userPrincipalName: upn, mail: upn, displayName, accountEnabled: true, ...extra });

describe("namesCompatible", () => {
  it("aceita a mesma pessoa com nome abreviado/inicial", () => {
    expect(namesCompatible("Joao Felipe Scravoni Cardoso De Paiva", "Joao Felipe Scravoni C de Paiva")).toBe(true);
    expect(namesCompatible("Patricia Cristina Da Silva", "Patrícia Cristina da Silva")).toBe(true);
    expect(namesCompatible("Lucas Pereira Dos Santos", "Lucas Santos")).toBe(true);
  });
  it("rejeita homônimos e contas genéricas", () => {
    expect(namesCompatible("Fernanda Maciel Sereno", "Luiz Felipe Falcone de Souza")).toBe(false);
    expect(namesCompatible("Francisco Sergio Lima Da Silva", "Francisco Moraes Silva")).toBe(false);
    expect(namesCompatible("Breno Henrique Oliveira Germano", "USR PIRAJUBA 175")).toBe(false);
    expect(namesCompatible("Bruno Da Cunha Bernardi", "Bruno Bernardi Backup")).toBe(false);
  });
  it("cópia do csvColabSync segue a mesma regra", () => {
    expect(csvNamesCompatible("Joao Felipe Scravoni Cardoso De Paiva", "Joao Felipe Scravoni C de Paiva")).toBe(true);
    expect(csvNamesCompatible("Fernanda Maciel Sereno", "Luiz Felipe Falcone de Souza")).toBe(false);
  });
});

describe("accountBelongsTo", () => {
  it("e-mail igual é sempre a mesma pessoa", () => {
    expect(accountBelongsTo({ nome: "Qualquer", email: "a.b@origoenergia.com.br" }, u("1", "a.b@origoenergia.com.br", "Outro Nome"))).toBe(true);
  });
  it("convidado externo com mesmo nome não é a conta do colaborador", () => {
    expect(accountBelongsTo({ nome: "Lucas Pereira Dos Santos", email: "lucas.santos@origoenergia.com.br" },
      u("2", "lucas.santos_nlconsulting.com.br#EXT#@ORIGOENERGIA.onmicrosoft.com", "Lucas Santos"))).toBe(false);
  });
  it("mesmo nome e domínio com UPN diferente continua aceito (troca de login)", () => {
    expect(accountBelongsTo({ nome: "Matheus Goncalves Lopes", email: "matheus.lopes@origoenergia.com.br" },
      u("3", "matheus.goncalves@origoenergia.com.br", "Matheus Goncalves Lopes"))).toBe(true);
  });
});

describe("matchEntraUser com matrícula/SAM reaproveitados", () => {
  const idx = buildEntraIndex([
    u("falcone", "luiz.falcone@origoenergia.com.br", "Luiz Felipe Falcone de Souza", { employeeId: "1008", onPremisesSamAccountName: "luiz.falcone" }),
    u("loja", "usr.pir175@origoenergia.com.br", "USR PIRAJUBA 175", { employeeId: "175" }),
  ]);
  it("desligado antigo com a mesma matrícula não herda a conta do ativo", () => {
    const m = matchEntraUser({ nome: "Fernanda Maciel Sereno", email: "fernanda.sereno@origoenergia.com.br", matricula: "1008", entra_id: "falcone" }, idx);
    expect(m.status).toBe("not_found");
  });
  it("matrícula igual a conta de loja não vincula", () => {
    expect(matchEntraUser({ nome: "Breno Henrique Oliveira Germano", email: "breno.germano@origoenergia.com.br", matricula: "175" }, idx).status).toBe("not_found");
  });
  it("o dono real continua encontrado", () => {
    const m = matchEntraUser({ nome: "Luiz Felipe Falcone De Souza", email: "luiz.falcone@origoenergia.com.br", matricula: "1008_ROW_2" }, idx);
    expect(m.status === "found" && m.user.id).toBe("falcone");
  });
});
