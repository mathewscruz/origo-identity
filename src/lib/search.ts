/** Busca única para listas do IAM: ignora caixa, acentos e espaços repetidos. */
export function normalizeSearchText(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .replace(/\s+/g, " ")
    .trim();
}

/** Todos os termos digitados precisam aparecer em pelo menos um dos campos. */
export function matchesSearch(search: string, ...values: unknown[]): boolean {
  const terms = normalizeSearchText(search).split(" ").filter(Boolean);
  if (!terms.length) return true;
  const haystack = normalizeSearchText(values.filter((value) => value !== null && value !== undefined).join(" "));
  return terms.every((term) => haystack.includes(term));
}
