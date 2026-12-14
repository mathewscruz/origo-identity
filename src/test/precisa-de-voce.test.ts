import { describe, expect, it } from "vitest";
import { pendingGroups, pendingTotal } from "@/lib/precisaDeVoce";

describe("central Precisa de você", () => {
  it("mostra só os grupos com algo a fazer e abre a lista filtrada", () => {
    const groups = pendingGroups({ aprovacoes: 0, contas_sem_dono: 30, cargos_sem_perfil: 79, parados: 1 });
    expect(groups.map((g) => g.key)).toEqual(["parados", "contas_sem_dono", "cargos_sem_perfil"]);
    expect(groups.find((g) => g.key === "contas_sem_dono")?.to).toBe("/contas-servico?filtro=sem_dono");
    expect(groups.find((g) => g.key === "cargos_sem_perfil")?.to).toBe("/configuracoes/cargos?filtro=sem_perfil");
  });
  it("soma tudo o que depende de uma pessoa", () => {
    expect(pendingTotal({ aprovacoes: 2, falhas: 4, quarentena: 0 })).toBe(6);
    expect(pendingTotal(null)).toBe(0);
  });
});
