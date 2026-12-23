import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// O PDFKit só aceita Buffer, ArrayBuffer ou data URI; um Uint8Array é tratado como caminho de arquivo e derruba o PDF.
describe("logotipo no PDF da revisão", () => {
  const source = readFileSync("supabase/functions/export-review-report/generators.ts", "utf8");
  const calls = [...source.matchAll(/doc\.image\(([^,]+),/g)].map((match) => match[1].trim());

  it("entrega o logotipo ao PDF em formato aceito", () => {
    expect(calls.length).toBeGreaterThan(0);
    for (const argument of calls) expect(argument).toBe("ORIGO_LOGO_BYTES.buffer");
  });
});
