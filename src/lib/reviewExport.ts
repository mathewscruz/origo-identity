import { supabase } from "@/integrations/supabase/client";

export type ReviewExportFormat = "pdf" | "xlsx";
export interface ReviewExportFile { blob: Blob; filename: string; format: ReviewExportFormat }

function filenameFromDisposition(disposition: string | null, fallback: string): string {
  const encoded = disposition?.match(/filename\*=UTF-8''([^;]+)/i)?.[1];
  if (encoded) {
    try { return decodeURIComponent(encoded); } catch { /* usa o nome simples */ }
  }
  return disposition?.match(/filename="?([^";]+)"?/i)?.[1] || fallback;
}

export async function requestReviewExport(revisaoId: string, format: ReviewExportFormat): Promise<ReviewExportFile> {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Sessão expirada — entre novamente.");
  const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/export-review-report`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${session.access_token}`,
      apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ revisao_id: revisaoId, formato: format }),
  });
  if (!response.ok) {
    let message = "Não foi possível gerar o relatório.";
    try {
      const body = await response.json();
      message = body?.error || body?.message || message;
    } catch { /* resposta sem JSON */ }
    if (response.status === 401) message = "Sessão expirada — entre novamente.";
    if (response.status === 403) message = "Sem permissão para exportar esta revisão.";
    throw new Error(message);
  }
  const blob = await response.blob();
  if (!blob.size) throw new Error("O relatório foi gerado vazio. Tente novamente.");
  const extension = format === "pdf" ? "pdf" : "xlsx";
  return {
    blob,
    filename: filenameFromDisposition(response.headers.get("Content-Disposition"), `revisao-acesso.${extension}`),
    format,
  };
}
