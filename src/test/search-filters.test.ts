import { describe, expect, it } from "vitest";
import { matchesSearch, normalizeSearchText } from "@/lib/search";

describe("busca compartilhada do IAM", () => {
  it("ignora acentos, caixa e espaços repetidos", () => {
    expect(normalizeSearchText("  João   da SILVA ")).toBe("joao da silva");
    expect(matchesSearch("joao silva", "João da Silva")).toBe(true);
    expect(matchesSearch("JOÃO", "joao.silva@origoenergia.com.br")).toBe(true);
  });

  it("exige todos os termos em qualquer combinação dos campos", () => {
    expect(matchesSearch("12345 maria", "Maria Souza", null, "12345")).toBe(true);
    expect(matchesSearch("12345 maria", "Maria Souza", null, "99999")).toBe(false);
    expect(matchesSearch("", null, undefined)).toBe(true);
  });
});
