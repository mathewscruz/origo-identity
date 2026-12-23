import { useMemo, useState } from "react";
import { Download, Eye, ScrollText } from "lucide-react";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DetailPanel from "@/components/DetailPanel";
import TablePagination from "@/components/TablePagination";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import FilterBar from "@/components/filters/FilterBar";
import SearchInput from "@/components/filters/SearchInput";
import SearchableSelect from "@/components/filters/SearchableSelect";
import useFilterParams from "@/hooks/useFilterParams";
import useDebouncedValue from "@/hooks/useDebouncedValue";
import { useAuditoriaFiltros, useAuditoriaPage } from "@/hooks/useOrigoData";
import { supabase } from "@/integrations/supabase/client";
import { humanize } from "@/lib/labels";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any;

const DEFAULTS = { q: "", entidade: "todas", operador: "todos", acao: "todas", periodo: "todos", de: "", ate: "", page: "1", page_size: "25" };
const PERIODOS: Record<string, string> = { todos: "Todo o período", hoje: "Hoje", "7": "Últimos 7 dias", "30": "Últimos 30 dias", personalizado: "Período personalizado" };
const entidadeColors: Record<string, string> = {
  colaboradores: "bg-info/15 text-info border-info/30", terceiros: "bg-violet-500/15 text-violet-700 border-violet-500/30",
  iam_queue: "bg-primary/15 text-primary border-primary/30", eventos_jml: "bg-success/15 text-success border-success/30",
  excecoes: "bg-warning/15 text-warning border-warning/30", parametros: "bg-destructive/15 text-destructive border-destructive/30", scheduler: "bg-muted text-muted-foreground",
};

function periodRange(periodo: string, de: string, ate: string) {
  if (periodo === "todos") return {};
  const now = new Date();
  if (periodo === "hoje") {
    const from = new Date(now); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(to.getDate() + 1);
    return { from: from.toISOString(), to: to.toISOString() };
  }
  if (periodo === "7" || periodo === "30") return { from: new Date(now.getTime() - Number(periodo) * 86400000).toISOString() };
  if (periodo === "personalizado") {
    const to = ate ? new Date(`${ate}T00:00:00`) : null;
    if (to) to.setDate(to.getDate() + 1);
    return { from: de ? new Date(`${de}T00:00:00`).toISOString() : undefined, to: to?.toISOString() };
  }
  return {};
}

export default function AuditoriaPage() {
  const [selected, setSelected] = useState<Row | null>(null);
  const [exporting, setExporting] = useState(false);
  const { values, setFilter, setFilters, clearFilters } = useFilterParams(DEFAULTS);
  const page = Math.max(1, Number(values.page) || 1);
  const pageSize = [25, 50, 100].includes(Number(values.page_size)) ? Number(values.page_size) : 25;
  const buscaDebounced = useDebouncedValue(values.q.trim());
  const range = periodRange(values.periodo, values.de, values.ate);
  const query = {
    page, pageSize, search: buscaDebounced || undefined,
    entidade: values.entidade !== "todas" ? values.entidade : undefined,
    operador: values.operador !== "todos" ? values.operador : undefined,
    acao: values.acao !== "todas" ? values.acao : undefined,
    from: range.from, to: range.to,
  };
  const { data, isLoading, error, refetch } = useAuditoriaPage(query);
  const { data: filtros } = useAuditoriaFiltros();
  const rows = data?.rows ?? [];
  const total = data?.total ?? 0;

  const fetchExportPage = async (targetPage: number) => {
    const { data: result, error: rpcError } = await (supabase as Row).rpc("auditoria_search_page", {
      p_page: targetPage, p_page_size: 1000, p_search: query.search || null,
      p_entidade: query.entidade || null, p_operador: query.operador || null, p_acao: query.acao || null,
      p_from: query.from || null, p_to: query.to || null,
    });
    if (rpcError) throw rpcError;
    return { rows: (result?.rows ?? []) as Row[], total: Number(result?.total ?? 0) };
  };

  const exportCsv = async () => {
    setExporting(true);
    try {
      const first = await fetchExportPage(1);
      const all = [...first.rows];
      for (let nextPage = 2; nextPage <= Math.ceil(first.total / 1000); nextPage++) {
        const next = await fetchExportPage(nextPage);
        if (!next.rows.length) throw new Error(`Leitura incompleta na página ${nextPage}.`);
        all.push(...next.rows);
      }
      if (all.length !== first.total) throw new Error(`Leitura incompleta: ${all.length} de ${first.total} registros.`);
      if (!all.length) { toast.warning("Nenhum registro para exportar"); return; }
      const headers = ["Data e hora", "Operador", "Ação", "Entidade", "ID", "Resumo"];
      const lines = all.map((a) => [new Date(a.timestamp).toLocaleString("pt-BR"), a.operador || "", a.acao, a.entidade, a.entidade_id || "", a.resumo || ""]);
      const csv = [headers.join(";"), ...lines.map((row) => row.map((cell: string) => `"${String(cell).replace(/"/g, '""')}"`).join(";"))].join("\n");
      const blob = new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = `auditoria_${new Date().toISOString().slice(0, 10)}.csv`; anchor.click();
      URL.revokeObjectURL(url);
      toast.success(`${all.length.toLocaleString("pt-BR")} registro(s) exportado(s) com todos os filtros`);
    } catch (err) {
      toast.error("Não foi possível exportar a auditoria completa", { description: err instanceof Error ? err.message : String(err) });
    } finally { setExporting(false); }
  };

  const activeFilters = [
    ...(values.q ? [{ key: "q", label: `Busca: ${values.q}`, onRemove: () => setFilter("q", "") }] : []),
    ...(values.periodo !== "todos" ? [{ key: "periodo", label: PERIODOS[values.periodo] ?? values.periodo, onRemove: () => setFilters({ periodo: "todos", de: "", ate: "" }) }] : []),
    ...(values.acao !== "todas" ? [{ key: "acao", label: `Ação: ${humanize(values.acao)}`, onRemove: () => setFilter("acao", "todas") }] : []),
    ...(values.entidade !== "todas" ? [{ key: "entidade", label: `Entidade: ${humanize(values.entidade)}`, onRemove: () => setFilter("entidade", "todas") }] : []),
    ...(values.operador !== "todos" ? [{ key: "operador", label: `Operador: ${values.operador}`, onRemove: () => setFilter("operador", "todos") }] : []),
  ];
  const entityOptions = useMemo(() => [{ value: "todas", label: "Todas as entidades" }, ...(filtros?.entidades ?? []).map((name) => ({ value: name, label: humanize(name) }))], [filtros]);
  const operatorOptions = useMemo(() => [{ value: "todos", label: "Todos os operadores" }, ...(filtros?.operadores ?? []).map((name) => ({ value: name, label: name }))], [filtros]);

  return (
    <div className="space-y-4">
      <PageHeader title="Auditoria" icon={ScrollText} description="Trilha imutável de tudo o que aconteceu: quem fez, o quê, quando e em qual entidade." actions={<Button variant="outline" onClick={exportCsv} disabled={exporting}><Download className="mr-1 h-4 w-4" />{exporting ? "Exportando…" : "Exportar CSV"}</Button>} />
      <FilterBar
        search={<SearchInput placeholder="Ação, resumo, operador ou ID…" value={values.q} onValueChange={(value) => setFilter("q", value)} />}
        filters={<>
          <Select value={values.periodo} onValueChange={(value) => setFilters({ periodo: value, de: "", ate: "" })}><SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(PERIODOS).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select>
          <Select value={values.acao} onValueChange={(value) => setFilter("acao", value)}><SelectTrigger className="w-[190px]"><SelectValue placeholder="Todas as ações" /></SelectTrigger><SelectContent><SelectItem value="todas">Todas as ações</SelectItem>{(filtros?.acoes ?? []).map((name) => <SelectItem key={name} value={name}>{humanize(name)}</SelectItem>)}</SelectContent></Select>
          <SearchableSelect value={values.entidade} onValueChange={(value) => setFilter("entidade", value)} options={entityOptions} placeholder="Todas as entidades" searchPlaceholder="Buscar entidade…" className="w-[190px]" />
          <SearchableSelect value={values.operador} onValueChange={(value) => setFilter("operador", value)} options={operatorOptions} placeholder="Todos os operadores" searchPlaceholder="Buscar operador…" className="w-[220px]" />
          {values.periodo === "personalizado" && <><Input aria-label="Data inicial" type="date" value={values.de} onChange={(event) => setFilter("de", event.target.value)} className="w-[150px]" /><Input aria-label="Data final" type="date" value={values.ate} onChange={(event) => setFilter("ate", event.target.value)} className="w-[150px]" /></>}
        </>}
        activeFilters={activeFilters} onClear={clearFilters} resultCount={total} resultLabel="registro(s)"
      />

      <div className="flex items-start gap-5">
        <Card className="min-w-0 flex-1"><CardContent className="p-0">
          {isLoading && rows.length === 0 ? <div className="space-y-3 p-4">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
            : error ? <EmptyState title="Não foi possível carregar a Auditoria" message={error.message} action={<Button variant="outline" onClick={() => refetch()}>Tentar novamente</Button>} />
            : rows.length === 0 ? <div className="py-10"><EmptyState message="Nenhum registro com esses filtros." action={activeFilters.length ? <Button variant="outline" onClick={clearFilters}>Limpar filtros</Button> : undefined} /></div>
            : <div className="overflow-x-auto"><table data-mhide="2 3" className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground"><th className="p-3 font-medium">Quando</th><th className="p-3 font-medium">Operador</th><th className="p-3 font-medium">Ação</th><th className="p-3 font-medium hidden md:table-cell">Entidade</th><th className="p-3 font-medium">Resumo</th><th className="p-3 font-medium"></th></tr></thead><tbody>
              {rows.map((a) => <tr key={a.id} onClick={() => setSelected(selected?.id === a.id ? null : a)} className={`cursor-pointer border-b last:border-0 hover:bg-muted/40 ${selected?.id === a.id ? "bg-primary/5" : ""}`}><td className="p-3 whitespace-nowrap font-mono text-xs text-muted-foreground">{new Date(a.timestamp).toLocaleString("pt-BR")}</td><td className="p-3 text-xs text-muted-foreground max-w-[180px] truncate">{a.operador || "—"}</td><td className="p-3 font-medium">{humanize(a.acao)}</td><td className="p-3 hidden md:table-cell"><Badge variant="outline" className={entidadeColors[a.entidade] || ""}>{humanize(a.entidade)}</Badge></td><td className="p-3 text-xs text-muted-foreground max-w-[420px] truncate" title={a.resumo || ""}>{a.resumo || "—"}</td><td className="p-3 text-muted-foreground"><Eye className="h-3.5 w-3.5" /></td></tr>)}
            </tbody></table></div>}
        </CardContent></Card>
        {selected && <DetailPanel onClose={() => setSelected(null)}><p className="pr-8 text-lg font-semibold">{humanize(selected.acao)}</p><p className="text-sm text-muted-foreground">{new Date(selected.timestamp).toLocaleString("pt-BR")}</p><div className="mt-5 space-y-4 text-sm"><div><p className="text-xs text-muted-foreground">Operador</p><p className="break-all">{selected.operador || "—"}</p></div><div><p className="text-xs text-muted-foreground">Entidade</p><p>{humanize(selected.entidade)}</p>{selected.entidade_id && <p className="break-all font-mono text-xs text-muted-foreground">{selected.entidade_id}</p>}</div><div><p className="text-xs text-muted-foreground">Resumo</p><p>{selected.resumo || "—"}</p></div>{selected.detalhes && <div><p className="mb-1 text-xs text-muted-foreground">Detalhes</p><pre className="max-h-[420px] overflow-auto rounded-lg bg-muted p-3 text-xs">{JSON.stringify(selected.detalhes, null, 2)}</pre></div>}</div></DetailPanel>}
      </div>
      <TablePagination totalItems={total} pageSize={pageSize} currentPage={page} onPageChange={(next) => setFilter("page", String(next))} onPageSizeChange={(size) => setFilters({ page_size: String(size), page: "1" })} />
    </div>
  );
}
