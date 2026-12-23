import { describe, expect, it } from "vitest";
import { fetchAllPages, pageOffsets } from "@/lib/queryPagination";

describe("paginação completa", () => {
  it("busca além da primeira página de 1.000 registros", async () => {
    const source = Array.from({ length: 1235 }, (_, index) => ({ id: String(index + 1) }));
    const result = await fetchAllPages<typeof source[number]>(async (from, to) => ({
      data: source.slice(from, to + 1), error: null, count: source.length,
    }));
    expect(result).toHaveLength(1235);
    expect(result[1000]).toEqual({ id: "1001" });
    expect(result[1234]).toEqual({ id: "1235" });
  });

  it("não cria páginas desnecessárias para resultados menores", () => {
    expect(pageOffsets(999, 999)).toEqual([]);
    expect(pageOffsets(1000, 1000)).toEqual([]);
    expect(pageOffsets(1235, 1000)).toEqual([1000]);
    expect(pageOffsets(2500, 1000)).toEqual([1000, 2000]);
  });

  it("falha explicitamente se o backend omitir registros", async () => {
    await expect(fetchAllPages(async (from) => ({
      data: from === 0 ? Array.from({ length: 1000 }, (_, id) => ({ id })) : [],
      error: null, count: 1235,
    }))).rejects.toThrow("1.000 de 1.235");
  });
});
