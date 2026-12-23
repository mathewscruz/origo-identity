import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  AlertDialog as AD, AlertDialogAction as ADAction, AlertDialogCancel as ADCancel,
  AlertDialogContent as ADContent, AlertDialogDescription as ADDesc,
  AlertDialogFooter as ADFooter, AlertDialogHeader as ADHeader, AlertDialogTitle as ADTitle,
} from "@/components/ui/alert-dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Check, X, RefreshCw, AlertTriangle, ChevronLeft, ChevronRight, Sparkles, Bot } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import EmptyState from "@/components/EmptyState";
import { authedFetch } from "@/lib/authedFetch";
import { useResourceNameResolver } from "@/lib/resourceNames";
import { QUEUE_ACTION_LABELS } from "@/lib/queueLabels";
import { actionLabels, actionColor, rowTone, contextBadges, DivergenceCell } from "./aprovacaoHelpers";
import SearchInput from "@/components/filters/SearchInput";
import FilterBar from "@/components/filters/FilterBar";
import useFilterParams from "@/hooks/useFilterParams";
import useDebouncedValue from "@/hooks/useDebouncedValue";

interface IamQueueItem {
  id: string;
  action_type: string;
  status: string;
  payload_json: any;
  requested_by: string | null;
  target_identity: string | null;
  colaborador_id: string | null;
  created_at: string;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  result_message: string | null;
}


const PAGE_SIZE = 50;
const originLabel = (value: string) => ({ manual: "Manual", manual_individual: "Acesso individual", entra_sync: "Sincronização Entra", sistema: "Sistema" }[value] ?? value.replace(/[_-]+/g, " "));

/**
 * Aba "Aguardando aprovação" da Fila de Provisionamento: decide (aprova/recusa) os itens
 * antes de irem ao Órigo Agente. Histórico/execução ficam na aba de itens da fila.
 */
export default function AprovacaoTab() {
  const { role } = useAuth();
  const qc = useQueryClient();
  const isAdmin = role === "admin" || role === "platform_admin";

  const { values, setFilter, clearFilters } = useFilterParams({ q: "", action: "todos", origem: "todos", criticas: "0" });
  const busca = values.q;
  const actionFilter = values.action;
  const originFilter = values.origem;
  const onlyCritical = values.criticas === "1";
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [detailItem, setDetailItem] = useState<IamQueueItem | null>(null);
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [rejectTargetIds, setRejectTargetIds] = useState<string[]>([]);
  
  const [reconcileOpen, setReconcileOpen] = useState(false);
  const [page, setPage] = useState(0);

  // Reset page when filters/tab change
  useEffect(() => { setPage(0); setSelected(new Set()); }, [actionFilter, originFilter, onlyCritical]);

  // ─── Approval mode toggle ───
  const { data: approvalMode, refetch: refetchMode } = useQuery({
    queryKey: ["iam-approval-mode"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("parametros").select("valor").eq("chave", "iam_approval_required").maybeSingle();
      return data?.valor === "true";
    },
  });

  const toggleMode = useMutation({
    mutationFn: async (enabled: boolean) => {
      const { error } = await (supabase as any)
        .from("parametros")
        .update({ valor: enabled ? "true" : "false" })
        .eq("chave", "iam_approval_required");
      if (error) throw error;
    },
    onSuccess: () => { refetchMode(); toast.success("Modo atualizado"); },
    onError: (e: any) => toast.error(`Erro: ${e.message}`),
  });


  // ─── Count of create_if_not_exists in waiting_approval (for reconcile banner) ───
  const { data: createIfNotExistsCount = 0, refetch: refetchCreateCount } = useQuery({
    queryKey: ["iam-create-if-not-exists-count"],
    queryFn: async () => {
      const { count } = await (supabase as any)
        .from("iam_queue").select("id", { count: "exact", head: true })
        .eq("action_type", "create_if_not_exists")
        .in("status", ["waiting_approval", "pending"]);
      return count || 0;
    },
  });

  // Debounce a busca para não bater no banco a cada tecla
  const buscaDebounced = useDebouncedValue(busca.trim());
  useEffect(() => { setPage(0); }, [buscaDebounced]);

  // ─── Paginated queue ───
  const queryKey = ["iam-approval-queue", page, actionFilter, originFilter, buscaDebounced, onlyCritical];
  const { data: pageData, isLoading, refetch } = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("iam_queue_search_page", {
        p_page: page + 1, p_page_size: PAGE_SIZE, p_status: ["waiting_approval"],
        p_action_type: actionFilter !== "todos" ? actionFilter : null,
        p_requested_by: originFilter !== "todos" ? originFilter : null,
        p_search: buscaDebounced || null, p_processed_from: null,
        p_only_critical: onlyCritical, p_colaborador_id: null, p_terceiro_id: null,
      });
      if (error) throw error;
      return { items: (data?.rows ?? []) as IamQueueItem[], total: Number(data?.total ?? 0) };
    },
    // Realtime cobre atualizações; sem polling aqui.
    placeholderData: (prev) => prev,
  });

  const items = pageData?.items || [];
  const total = pageData?.total || 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // ─── Available filter options via RPC (sem truncar em 2000) ───
  const { data: filterOptions } = useQuery({
    queryKey: ["iam-filter-options"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("iam_queue_distinct_actions_origins", {
        status_filter: ["waiting_approval"],
      });
      if (error) throw error;
      const actions = Array.from(new Set((data || []).map((d: any) => d.action_type).filter(Boolean))).sort();
      const origins = Array.from(new Set((data || []).map((d: any) => d.requested_by).filter(Boolean))).sort();
      return { actions, origins };
    },
  });

  // Busca e criticidade já são aplicadas no banco, antes da paginação.
  const filtered = items;

  // Realtime: useRealtimeSync (AppLayout) invalida as chaves "iam-*" quando iam_queue muda.

  // ─── Mutations ───
  const approveMutation = useMutation({
    mutationFn: async (ids: string[]) => {
      // Decisão no banco: máquina de estados, approved_by = usuário logado, anti-auto-aprovação,
      // órfãos aprovados viram disable_entra, auditoria — tudo numa transação (RPC iam_queue_decidir).
      const { error } = await (supabase as any).rpc("iam_queue_decidir", { p_ids: ids, p_decisao: "approve", p_motivo: null });
      if (error) throw error;
      // Fire-and-forget: kicks the worker immediately, don't await
      return ids;
    },
    onMutate: async (ids) => {
      // Optimistic: remove IDs from current page cache
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<any>(queryKey);
      if (prev) {
        qc.setQueryData(queryKey, {
          ...prev,
          items: prev.items.filter((i: IamQueueItem) => !ids.includes(i.id)),
          total: Math.max(0, prev.total - ids.length),
        });
      }
      setSelected((s) => { const n = new Set(s); ids.forEach((id) => n.delete(id)); return n; });
      return { prev };
    },
    onSuccess: (ids) => {
      toast.success(`${ids.length} item(ns) aprovado(s) — o Órigo Agente executa na próxima leitura da fila`);
      qc.invalidateQueries({ queryKey: ["iam-approval-queue"] });
    },
    onError: (e: any, _ids, ctx: any) => {
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      toast.error(`Erro ao aprovar: ${e.message}`);
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ ids, reason }: { ids: string[]; reason: string }) => {
      const { data: userData } = await supabase.auth.getUser();
      const uid = userData?.user?.id;

      // Descobre órfãos para registrá-los como contas conhecidas (não voltam à revisão)
      const { data: rows } = await (supabase as any)
        .from("iam_queue").select("id, action_type, payload_json").in("id", ids);
      const orphans = (rows || []).filter((r: any) => r.action_type === "review_orphan_entra");

      const { error } = await (supabase as any).rpc("iam_queue_decidir", { p_ids: ids, p_decisao: "reject", p_motivo: reason || "Rejeitado" });
      if (error) throw error;

      if (orphans.length > 0) {
        const inserts = orphans
          .filter((o: any) => o.payload_json?.entra_id)
          .map((o: any) => ({
            entra_id: o.payload_json.entra_id,
            display_name: o.payload_json.displayName || null,
            email: o.payload_json.mail || o.payload_json.userPrincipalName || null,
            motivo: reason || "Conta legítima (marcada na revisão)",
            created_by: uid || null,
          }));
        if (inserts.length > 0) {
          await (supabase as any)
            .from("contas_admin_conhecidas")
            .upsert(inserts, { onConflict: "entra_id" });
        }
      }

      await (supabase as any).from("auditoria").insert({
        entidade: "iam_queue", acao: "recusar",
        resumo: `${ids.length} ação(ões) IAM recusada(s)${orphans.length ? ` (${orphans.length} órfão(s) marcado(s) como legítimos)` : ""}`,
        detalhes: { ids, reason, orphan_ids: orphans.map((o: any) => o.id) },
      });
      return ids;
    },
    onMutate: async ({ ids }) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<any>(queryKey);
      if (prev) {
        qc.setQueryData(queryKey, {
          ...prev,
          items: prev.items.filter((i: IamQueueItem) => !ids.includes(i.id)),
          total: Math.max(0, prev.total - ids.length),
        });
      }
      return { prev };
    },
    onSuccess: (ids) => {
      toast.success(`${ids.length} item(ns) recusado(s)`);
      setSelected(new Set());
      setRejectOpen(false);
      setRejectReason("");
      setRejectTargetIds([]);
      qc.invalidateQueries({ queryKey: ["iam-approval-queue"] });
    },
    onError: (e: any, _v, ctx: any) => {
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      toast.error(`Erro ao recusar: ${e.message}`);
    },
  });


  // ─── Reconciliação (reconcile-identities): último job e progresso ───
  const STALE_MS = 15 * 60 * 1000;
  const isJobStale = (job: any) =>
    !!job && job.status === "running" &&
    Date.now() - new Date(job.updated_at).getTime() > STALE_MS;

  const { data: reconcileJob, refetch: refetchReconcileJob } = useQuery({
    queryKey: ["sync_jobs", "reconcile_identities"],
    queryFn: async () => {
      const { data } = await (supabase as any)
        .from("sync_jobs")
        .select("id, status, phase, message, users_total, users_created, users_updated, users_percent, error, updated_at, created_at")
        .eq("tipo", "reconcile_identities")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      return data as any;
    },
    // Poll every 3s only while actually running AND fresh; stop otherwise so a zombie job doesn't hog the UI.
    refetchInterval: (query) => {
      const j = query.state.data;
      if (!j || j.status !== "running") return false;
      return isJobStale(j) ? false : 3000;
    },
  });

  const reconcileRunning = !!reconcileJob && reconcileJob.status === "running" && !isJobStale(reconcileJob);
  const reconcileStale = !!reconcileJob && reconcileJob.status === "running" && isJobStale(reconcileJob);

  // Toast when a running job transitions to success/error
  useEffect(() => {
    if (!reconcileJob) return;
    const key = `reconcile-toast-${reconcileJob.id}-${reconcileJob.status}`;
    if (reconcileJob.status === "done" && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      toast.success("Reconciliação concluída.");
      qc.invalidateQueries({ queryKey: ["iam-approval-queue"] });
      qc.invalidateQueries({ queryKey: ["iam-create-if-not-exists-count"] });
    } else if (reconcileJob.status === "error" && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      toast.error(reconcileJob.error || reconcileJob.message || "Falha na reconciliação");
    }
  }, [reconcileJob?.id, reconcileJob?.status]);

  const reconcileMutation = useMutation({
    mutationFn: async () => {
      const url = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/reconcile-identities`;
      const res = await authedFetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      const body = await res.json();
      if (!res.ok && res.status !== 202) throw new Error(body?.error || `HTTP ${res.status}`);
      return body;
    },
    onSuccess: (body: any) => {
      if (body?.already_running) {
        toast.info("Reconciliação já em andamento.");
      } else {
        toast.success("Reconciliação iniciada — acompanhe o progresso aqui.");
      }
      setReconcileOpen(false);
      refetchReconcileJob();
    },
    onError: (e: any) => toast.error(`Erro ao iniciar reconciliação: ${e.message}`),
  });

  const phaseLabels: Record<string, string> = {
    iniciando: "Iniciando…",
    carregando_colabs: "Carregando colaboradores…",
    baixando_entra: "Baixando Entra ID…",
    vinculando: "Vinculando colaboradores…",
    resolvendo_joiners: "Resolvendo joiners e criações abertas…",
    enfileirando_disable: "Conferindo desligados…",
    cobertura: "Analisando ativos…",
    orfaos: "Detectando contas órfãs…",
    done: "Concluído",
    erro: "Erro",
    timeout: "Interrompido",
  };
  const humanPhase = (p?: string | null) => (p ? phaseLabels[p] || p : "");
  const relTime = (iso?: string | null) => {
    if (!iso) return "";
    const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (s < 60) return `${s}s`;
    if (s < 3600) return `${Math.floor(s / 60)}m`;
    return `${Math.floor(s / 3600)}h`;
  };


  // ─── UI helpers ───
  function toggleOne(id: string) {
    const s = new Set(selected);
    if (s.has(id)) s.delete(id); else s.add(id);
    setSelected(s);
  }
  function toggleAll() {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((i) => i.id)));
  }
  function openReject(ids: string[]) {
    setRejectTargetIds(ids);
    setRejectReason("");
    setRejectOpen(true);
  }

  return (
    <div className="space-y-4 max-w-full">
      {/* Reconcile banner — only when there's work to do or an active run */}
      {isAdmin && (createIfNotExistsCount > 0 || reconcileRunning || reconcileStale) && (
        <Card className="border-blue-300 bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="py-4 flex items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <Sparkles className={`h-5 w-5 text-blue-600 mt-0.5 shrink-0 ${reconcileRunning ? "animate-pulse" : ""}`} />
              <div className="text-sm">
                {reconcileRunning ? (
                  <>
                    <p className="font-medium text-blue-900 dark:text-blue-200">
                      {humanPhase(reconcileJob?.phase) || "Reconciliando…"} — {reconcileJob?.users_percent ?? 0}%
                    </p>
                    <p className="text-blue-800 dark:text-blue-300/90">
                      {reconcileJob?.message || "Processando em segundo plano."}
                      <span className="text-blue-700/70 dark:text-blue-300/70"> · atualizado há {relTime(reconcileJob?.updated_at)}</span>
                    </p>
                    <div className="mt-2 h-1.5 w-64 rounded-full bg-blue-200 dark:bg-blue-900 overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all" style={{ width: `${reconcileJob?.users_percent ?? 0}%` }} />
                    </div>
                  </>
                ) : reconcileStale ? (
                  <>
                    <p className="font-medium text-amber-900 dark:text-amber-200">
                      Última execução parou em {reconcileJob?.users_percent ?? 0}% — sem atualização há {relTime(reconcileJob?.updated_at)}.
                    </p>
                    <p className="text-amber-800 dark:text-amber-300/90">
                      Rode a reconciliação novamente para continuar.
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-blue-900 dark:text-blue-200">
                      {createIfNotExistsCount.toLocaleString("pt-BR")} criações aguardando reconciliação
                    </p>
                    <p className="text-blue-800 dark:text-blue-300/90">
                      A reconciliação compara a base com o Entra ID: vincula contas, cancela criações de quem já existe ou está desligado e detecta contas órfãs.
                    </p>
                  </>
                )}
              </div>
            </div>
            <Button
              variant="default"
              size="sm"
              onClick={() => setReconcileOpen(true)}
              className="shrink-0"
              disabled={reconcileMutation.isPending || reconcileRunning}
            >
              <Sparkles className={`h-4 w-4 mr-2 ${reconcileRunning ? "animate-spin" : ""}`} />
              {reconcileRunning ? "Reconciliando…" : reconcileMutation.isPending ? "Iniciando…" : "Reconciliar identidades"}
            </Button>
          </CardContent>
        </Card>
      )}


      {/* Toggle card */}
      <Card className={approvalMode ? "border-primary/40 bg-primary/5" : "border-muted"}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle className="text-base">Modo Aprovação Obrigatória</CardTitle>
              <CardDescription className="flex items-center gap-1">
                <Bot className="h-3.5 w-3.5" /> Quando ligado, nenhuma ação é entregue ao Órigo Agente sem aprovação de um administrador.
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <Label htmlFor="mode" className="text-sm">{approvalMode ? "Ativado" : "Desativado"}</Label>
              <Switch id="mode" checked={!!approvalMode} disabled={!isAdmin || toggleMode.isPending} onCheckedChange={(v) => toggleMode.mutate(v)} />
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="space-y-4">
          {/* Filters */}
          <Card>
            <CardContent className="pt-4">
              <FilterBar
                search={<SearchInput value={busca} onValueChange={(value) => setFilter("q", value)} placeholder="Nome, e-mail ou identidade…" inputClassName="h-9" />}
                filters={<>
                  <Select value={actionFilter} onValueChange={(value) => setFilter("action", value)}><SelectTrigger className="w-[200px] h-9"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todas as ações</SelectItem>{(filterOptions?.actions || []).map((a: string) => <SelectItem key={a} value={a}>{actionLabels[a] || a}</SelectItem>)}</SelectContent></Select>
                  <Select value={originFilter} onValueChange={(value) => setFilter("origem", value)}><SelectTrigger className="w-[200px] h-9"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todas as origens</SelectItem>{(filterOptions?.origins || []).map((o: string) => <SelectItem key={o} value={o}>{originLabel(o)}</SelectItem>)}</SelectContent></Select>
                  <Button variant={onlyCritical ? "default" : "outline"} size="sm" onClick={() => setFilter("criticas", onlyCritical ? "0" : "1")} className="h-9" title="Filtrar ações destrutivas, divergências de status e contas órfãs"><AlertTriangle className="h-4 w-4 mr-1" />Só ações críticas</Button>
                  <Button variant="outline" size="sm" onClick={() => refetch()} className="h-9" aria-label="Atualizar lista"><RefreshCw className="h-4 w-4" /></Button>
                </>}
                activeFilters={[
                  ...(busca ? [{ key: "q", label: `Busca: ${busca}`, onRemove: () => setFilter("q", "") }] : []),
                  ...(actionFilter !== "todos" ? [{ key: "action", label: actionLabels[actionFilter] || actionFilter, onRemove: () => setFilter("action", "todos") }] : []),
                  ...(originFilter !== "todos" ? [{ key: "origem", label: `Origem: ${originLabel(originFilter)}`, onRemove: () => setFilter("origem", "todos") }] : []),
                  ...(onlyCritical ? [{ key: "criticas", label: "Só ações críticas", onRemove: () => setFilter("criticas", "0") }] : []),
                ]}
                onClear={clearFilters} resultCount={total} resultLabel="ação(ões)"
              />
            </CardContent>
          </Card>

          {/* Bulk action bar */}
          {selected.size > 0 && isAdmin && (
            <div className="sticky top-2 z-10 flex items-center gap-2 rounded-lg border bg-background p-2 shadow-sm">
              <span className="text-sm font-medium ml-2">{selected.size} selecionado(s)</span>
              <div className="flex-1" />
              <Button size="sm" variant="default" onClick={() => approveMutation.mutate(Array.from(selected))} disabled={approveMutation.isPending}>
                <Check className="h-4 w-4 mr-1" /> Aprovar selecionados
              </Button>
              <Button size="sm" variant="destructive" onClick={() => openReject(Array.from(selected))}>
                <X className="h-4 w-4 mr-1" /> Recusar selecionados
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setSelected(new Set())}>Limpar</Button>
            </div>
          )}

          {/* Table */}
          <Card>
            <CardContent className="p-0">
              {isLoading ? (
                <LoadingSkeleton />
              ) : filtered.length === 0 ? (
                <EmptyState message="Nada aguardando aprovação." />
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {isAdmin && (
                        <TableHead className="w-8">
                          <Checkbox checked={selected.size === filtered.length && filtered.length > 0} onCheckedChange={toggleAll} />
                        </TableHead>
                      )}
                      <TableHead>Ação</TableHead>
                      <TableHead>Alvo</TableHead>
                      <TableHead>Divergência / Motivo</TableHead>
                      <TableHead>Origem</TableHead>
                      <TableHead>Criado em</TableHead>
                                            <TableHead className="text-right">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.map((it) => (
                      <TableRow key={it.id} className={`cursor-pointer ${rowTone(it)}`} onClick={() => setDetailItem(it)}>
                        {isAdmin && (
                          <TableCell onClick={(e) => e.stopPropagation()}>
                            <Checkbox checked={selected.has(it.id)} onCheckedChange={() => toggleOne(it.id)} />
                          </TableCell>
                        )}
                        <TableCell>
                          <div className="flex flex-wrap gap-1 items-center">
                            <Badge variant="outline" className={`text-xs ${actionColor(it.action_type)}`}>
                              {actionLabels[it.action_type] || it.action_type}
                            </Badge>
                            {contextBadges(it).map((b, i) => (
                              <Badge key={i} variant="outline" className={`text-[10px] py-0 px-1.5 ${b.tone}`}>{b.label}</Badge>
                            ))}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs">
                          <div className="font-mono">{it.target_identity || "—"}</div>
                          {(it.payload_json?.displayName || it.payload_json?.mail) && (
                            <div className="text-muted-foreground truncate max-w-[220px]">
                              {it.payload_json?.displayName}{it.payload_json?.mail ? ` · ${it.payload_json.mail}` : ""}
                            </div>
                          )}
                        </TableCell>
                        <TableCell className="max-w-sm">
                          <DivergenceCell item={it} />
                        </TableCell>
                        <TableCell className="text-xs">{it.requested_by || "—"}</TableCell>
                        <TableCell className="text-xs">{new Date(it.created_at).toLocaleString("pt-BR")}</TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          {isAdmin && (
                            <div className="flex gap-1 justify-end">
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-emerald-700" onClick={() => approveMutation.mutate([it.id])} disabled={approveMutation.isPending}>
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                              <Button size="sm" variant="ghost" className="h-7 px-2 text-red-700" onClick={() => openReject([it.id])}>
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
              {/* Pagination */}
              {total > 0 && (
                <div className="flex items-center justify-between gap-4 p-3 border-t text-sm">
                  <span className="text-muted-foreground">
                    Página {page + 1} de {totalPages} — {total.toLocaleString("pt-BR")} itens
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => Math.max(0, p - 1))}>
                      <ChevronLeft className="h-4 w-4 mr-1" /> Anterior
                    </Button>
                    <Button size="sm" variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                      Próxima <ChevronRight className="h-4 w-4 ml-1" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
      </div>

      {/* Detail drawer */}
      <Sheet open={!!detailItem} onOpenChange={(o) => !o && setDetailItem(null)}>
        <SheetContent className="w-[600px] sm:max-w-[600px] overflow-y-auto">
          {detailItem && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-2">
                  <Badge variant="outline" className={actionColor(detailItem.action_type)}>{actionLabels[detailItem.action_type] || detailItem.action_type}</Badge>
                  {detailItem.target_identity}
                </SheetTitle>
                <SheetDescription>
                  Origem: {detailItem.requested_by || "—"} • Criado em {new Date(detailItem.created_at).toLocaleString("pt-BR")}
                </SheetDescription>
              </SheetHeader>
              <div className="mt-4 space-y-4">
                {detailItem.payload_json?.reason === "status_divergence" && (
                  <div className="rounded-md border border-amber-300 bg-amber-50 p-3 text-xs dark:bg-amber-950/20">
                    <div className="font-medium text-amber-900 dark:text-amber-200">Divergência de status</div>
                    <div className="mt-1 text-amber-900/90 dark:text-amber-100/90">
                      Base: <strong>{String(detailItem.payload_json.colab_status || "?")}</strong>
                      {" · "}Entra: <strong>{detailItem.payload_json.entra_account_enabled === false ? "desabilitado" : "habilitado"}</strong>
                    </div>
                    <div className="mt-1 text-amber-800/80 dark:text-amber-200/80">
                      Aprovar aplica a ação <em>{actionLabels[detailItem.action_type] || detailItem.action_type}</em> no Entra ID.
                    </div>
                  </div>
                )}
                {detailItem.action_type === "review_orphan_entra" && (
                  <div className="rounded-md border border-blue-300 bg-blue-50 p-3 text-xs dark:bg-blue-950/20">
                    <div className="font-medium text-blue-900 dark:text-blue-200">Conta órfã no Entra ID</div>
                    <div className="mt-1 text-blue-900/90 dark:text-blue-100/90">
                      Existe no Entra e não casou com nenhum colaborador da base.
                      {detailItem.payload_json?.createdDateTime && (
                        <> Criada em {new Date(detailItem.payload_json.createdDateTime).toLocaleDateString("pt-BR")}.</>
                      )}
                    </div>
                    <div className="mt-1 text-blue-800/80 dark:text-blue-200/80">
                      <strong>Aprovar</strong> desabilita a conta no Entra. <strong>Recusar</strong> marca como conta legítima e não voltará à revisão.
                    </div>
                  </div>
                )}
                <div>
                  <Label className="text-xs text-muted-foreground">Payload</Label>
                  <pre className="mt-1 text-xs bg-muted p-3 rounded overflow-x-auto max-h-96">
                    {JSON.stringify(detailItem.payload_json, null, 2)}
                  </pre>
                </div>
                {detailItem.result_message && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Resultado</Label>
                    <div className="mt-1 text-xs">{detailItem.result_message}</div>
                  </div>
                )}
                {detailItem.rejection_reason && (
                  <div>
                    <Label className="text-xs text-muted-foreground">Motivo da recusa</Label>
                    <div className="mt-1 text-xs text-red-700">{detailItem.rejection_reason}</div>
                  </div>
                )}
                {detailItem.approved_at && (
                  <div className="text-xs text-muted-foreground">
                    Decidido em {new Date(detailItem.approved_at).toLocaleString("pt-BR")}
                  </div>
                )}
                {detailItem.status === "waiting_approval" && isAdmin && (
                  <div className="flex gap-2 pt-2">
                    <Button className="flex-1" onClick={() => { approveMutation.mutate([detailItem.id]); setDetailItem(null); }}>
                      <Check className="h-4 w-4 mr-1" />Aprovar
                    </Button>
                    <Button variant="destructive" className="flex-1" onClick={() => { openReject([detailItem.id]); setDetailItem(null); }}>
                      <X className="h-4 w-4 mr-1" />Recusar
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* Reject dialog */}
      <AD open={rejectOpen} onOpenChange={setRejectOpen}>
        <ADContent>
          <ADHeader>
            <ADTitle>Recusar {rejectTargetIds.length} ação(ões)?</ADTitle>
            <ADDesc>As ações não serão executadas. Informe o motivo (obrigatório):</ADDesc>
          </ADHeader>
          <Textarea value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Ex.: colaborador em férias sem previsão..." rows={4} />
          <ADFooter>
            <ADCancel>Cancelar</ADCancel>
            <ADAction disabled={!rejectReason.trim() || rejectMutation.isPending} onClick={() => rejectMutation.mutate({ ids: rejectTargetIds, reason: rejectReason.trim() })}>
              Recusar
            </ADAction>
          </ADFooter>
        </ADContent>
      </AD>


      {/* Reconcile dialog */}
      <AD open={reconcileOpen} onOpenChange={setReconcileOpen}>
        <ADContent>
          <ADHeader>
            <ADTitle>Rodar reconciliação contra Entra ID?</ADTitle>
            <ADDesc>
              Vincula contas, cancela criações de quem já existe/está desligado, enfileira desabilitações de desligados e detecta órfãos. Roda em segundo plano.
            </ADDesc>
          </ADHeader>
          <ADFooter>
            <ADCancel>Cancelar</ADCancel>
            <ADAction onClick={() => reconcileMutation.mutate()} disabled={reconcileMutation.isPending}>
              {reconcileMutation.isPending ? "Reconciliando..." : "Rodar reconciliação"}
            </ADAction>
          </ADFooter>
        </ADContent>
      </AD>
    </div>
  );
}
