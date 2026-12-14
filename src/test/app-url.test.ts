import { describe, expect, it } from "vitest";
import { OFFICIAL_APP_URL, resolveAppUrl, toOfficialLink } from "../../supabase/functions/_shared/appUrl";
import { PUBLIC_APP_URL } from "@/lib/appUrl";

describe("endereço dos links enviados a pessoas", () => {
  it("usa o endereço oficial da Órigo por padrão", () => {
    expect(resolveAppUrl(undefined)).toBe("https://iam.origoenergia.com.br");
    expect(PUBLIC_APP_URL).toBe(OFFICIAL_APP_URL);
  });
  it("nunca gera link da Lovable", () => {
    expect(resolveAppUrl("https://origo-identity.lovable.app")).toBe(OFFICIAL_APP_URL);
    expect(resolveAppUrl("https://id-preview--abc.lovable.app/")).toBe(OFFICIAL_APP_URL);
  });
  it("nunca gera link sem conexão segura", () => {
    expect(resolveAppUrl("http://iam.origoenergia.com.br")).toBe(OFFICIAL_APP_URL);
    expect(resolveAppUrl("não é um endereço")).toBe(OFFICIAL_APP_URL);
  });
  it("troca a origem de um link interno antigo e mantém o caminho", () => {
    expect(toOfficialLink("https://origo-identity.lovable.app/revisao-externa/abc?x=1")).toBe(`${OFFICIAL_APP_URL}/revisao-externa/abc?x=1`);
    expect(toOfficialLink(`${OFFICIAL_APP_URL}/revisoes/1`)).toBe(`${OFFICIAL_APP_URL}/revisoes/1`);
    expect(toOfficialLink("")).toBe(OFFICIAL_APP_URL);
  });
});
