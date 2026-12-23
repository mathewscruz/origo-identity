export const QUERY_PAGE_SIZE = 1000;

export interface QueryPage<T> {
  data: T[] | null;
  error: { message: string } | null;
  count?: number | null;
}

export function pageOffsets(total: number, firstPageRows: number, pageSize = QUERY_PAGE_SIZE): number[] {
  if (firstPageRows < pageSize || total <= firstPageRows) return [];
  const offsets: number[] = [];
  for (let from = pageSize; from < total; from += pageSize) offsets.push(from);
  return offsets;
}

/** Lê todas as páginas de uma consulta ordenada de forma estável. */
export async function fetchAllPages<T>(
  fetchPage: (from: number, to: number, withCount: boolean) => Promise<QueryPage<T>>,
  pageSize = QUERY_PAGE_SIZE,
): Promise<T[]> {
  const first = await fetchPage(0, pageSize - 1, true);
  if (first.error) throw new Error(first.error.message);
  const rows = [...(first.data ?? [])];
  const total = first.count ?? rows.length;
  const offsets = pageOffsets(total, rows.length, pageSize);
  const rest = await Promise.all(offsets.map(async (from) => {
    const result = await fetchPage(from, from + pageSize - 1, false);
    if (result.error) throw new Error(result.error.message);
    return result.data ?? [];
  }));
  for (const page of rest) rows.push(...page);
  if (rows.length < total) throw new Error(`A leitura ficou incompleta: ${rows.length.toLocaleString("pt-BR")} de ${total.toLocaleString("pt-BR")} registros.`);
  return rows;
}
