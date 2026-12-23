import { useState } from "react";
import { ChevronDown, Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useCanEdit } from "@/hooks/useRole";
import { useToast } from "@/hooks/use-toast";
import { deliverFile } from "@/lib/downloadFile";
import { requestReviewExport, type ReviewExportFile, type ReviewExportFormat } from "@/lib/reviewExport";

export default function ReviewExportMenu({ revisaoId, disabled = false }: { revisaoId: string; disabled?: boolean }) {
  const canEdit = useCanEdit();
  const { toast } = useToast();
  const [generating, setGenerating] = useState<ReviewExportFormat | null>(null);
  const [ready, setReady] = useState<ReviewExportFile | null>(null);
  if (!canEdit) return null;

  const generate = async (format: ReviewExportFormat) => {
    setGenerating(format);
    try {
      setReady(await requestReviewExport(revisaoId, format));
    } catch (error) {
      toast({ title: "Não foi possível exportar", description: error instanceof Error ? error.message : String(error), variant: "destructive" });
    } finally {
      setGenerating(null);
    }
  };

  const size = ready ? `${(ready.blob.size / 1024 / 1024).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} MB` : "";
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm" disabled={disabled || generating !== null}>
            {generating ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : <Download className="mr-1 h-3.5 w-3.5" />}
            {generating ? "Gerando…" : "Exportar"}<ChevronDown className="ml-1 h-3.5 w-3.5" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => { void generate("pdf"); }}><FileText className="mr-2 h-4 w-4" />Relatório em PDF</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => { void generate("xlsx"); }}><FileSpreadsheet className="mr-2 h-4 w-4" />Planilha em Excel</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Dialog open={!!ready} onOpenChange={(open) => { if (!open) setReady(null); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Relatório pronto</DialogTitle>
            <DialogDescription>O arquivo contém o resultado completo da campanha no momento da geração.</DialogDescription>
          </DialogHeader>
          <div className="flex items-center gap-3 rounded-lg border bg-muted/30 p-3">
            {ready?.format === "pdf" ? <FileText className="h-8 w-8 shrink-0 text-primary" /> : <FileSpreadsheet className="h-8 w-8 shrink-0 text-primary" />}
            <div className="min-w-0"><p className="break-all text-sm font-medium">{ready?.filename}</p><p className="text-xs text-muted-foreground">{ready?.format === "pdf" ? "PDF" : "Excel"} · {size}</p></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReady(null)}>Fechar</Button>
            <Button onClick={() => { if (ready) { void deliverFile(ready.blob, ready.filename); setReady(null); } }}><Download className="mr-2 h-4 w-4" />Baixar arquivo</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
