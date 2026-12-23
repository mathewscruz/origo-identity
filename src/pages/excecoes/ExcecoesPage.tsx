import { useState, useMemo } from "react";
import { useCanEdit } from "@/hooks/useRole";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Check, X, Search, Clock, ShieldCheck, ShieldX, AlertTriangle, RefreshCw } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useExcecoes, useColaboradores, usePerfisAcesso } from "@/hooks/useOrigoData";
import { Skeleton } from "@/components/ui/skeleton";
import TablePagination, { usePagination } from "@/components/TablePagination";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { invokeFunction } from "@/lib/invokeFunction";
import { excecaoVencendo } from "@/lib/dashboardFilters";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import EmptyState from "@/components/EmptyState";
import { sendNotificationEmail } from "@/lib/sendNotificationEmail";
import PageHeader from "@/components/PageHeader";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import MetricStrip from "@/components/MetricStrip";
import { matchesSearch } from "@/lib/search";
import FilterBar from "@/components/filters/FilterBar";
import SearchInput from "@/components/filters/SearchInput";
import useFilterParams from "@/hooks/useFilterParams";

const statusColors: Record<string, string> = {
  pendente: "bg-warning/15 text-warning border-warning/30",
  aprovada: "bg-success/15 text-success border-success/30",
  rejeitada: "bg-destructive/15 text-destructive border-destructive/30",
  expirada: "bg-muted text-muted-foreground",
};

const tipoExcecaoLabels: Record<string, { label: string; class: string }> = {
  acesso: { label: "Concessão de Acesso", class: "bg-primary/15 text-primary border-primary/30" },
  manter_ativo: { label: "Manter Ativo", class: "bg-warning/15 text-warning border-warning/30" },
  status_manual: { label: "Override Manual de Status", class: "bg-warning/15 text-warning border-warning/30" },
};

type TabKey = "pendentes" | "aprovadas" | "rejeitadas" | "expiradas" | "todas";
const tabFilter: Record<TabKey, (e: { status: string; _expired?: boolean }) => boolean> = {
  pendentes: (e) => e.status === "pendente",
  aprovadas: (e) => e.status === "aprovada" && !e._expired,
  rejeitadas: (e) => e.status === "rejeitada",
  expiradas: (e) => e.status === "expirada" || e._expired === true,
  todas: () => true,
};

function markExpired(list: any[]): any[] {
  const today = new Date().toISOString().slice(0, 10);
  return list.map((e) => ({
    ...e,
    _expired: e.status === "aprovada" && e.validade && e.validade < today,
  }));
}

export default function ExcecoesPage() {
  const canEdit = useCanEdit();
  const { values: filterValues, setFilter, setFilters } = useFilterParams({ aba: "pendentes", pendencia: "", q: "" });
  const tab = (filterValues.aba in tabFilter ? filterValues.aba : "pendentes") as TabKey;
  const setTab = (value: TabKey) => setFilter("aba", value);
  const soVencendo = filterValues.pendencia === "vencendo";
  const setSoVencendo = (value: boolean) => setFilter("pendencia", value ? "vencendo" : "");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const search = filterValues.q;
  const setSearch = (value: string) => setFilter("q", value);
  const { data: excecoes, isLoading } = useExcecoes();
  const { data: colaboradores } = useColaboradores();
  const { data: perfisAcesso } = usePerfisAcesso();
  const { profile } = useAuth();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [decisionDialog, setDecisionDialog] = useState<{ id: string; action: "aprovada" | "rejeitada"; colabId?: string; perfilId?: string; tipoExcecao?: string } | null>(null);
  const [decisionComment, setDecisionComment] = useState("");
  const [processing, setProcessing] = useState(false);
  const [expiring, setExpiring] = useState(false);


  // Form state
  const [formTipoExcecao, setFormTipoExcecao] = useState("acesso");
  const [formColabId, setFormColabId] = useState("");
  const [formPerfilId, setFormPerfilId] = useState("");
  const [formColabSearch, setFormColabSearch] = useState("");
  const [formPerfilSearch, setFormPerfilSearch] = useState("");
  const [formJustificativa, setFormJustificativa] = useState("");
  const [formValidade, setFormValidade] = useState("");

  const qc = useQueryClient();
  const { toast } = useToast();

  const list = useMemo(() => markExpired((excecoes ?? []) as any[]), [excecoes]);

  const filteredBySearch = useMemo(() => {
    return list.filter((e: any) => matchesSearch(search, e.colaborador_nome, e.solicitante, e.perfil_solicitado, e.perfis_acesso?.nome));
  }, [list, search]);

  const filtered = filteredBySearch.filter(tabFilter[tab]).filter((e: any) => !soVencendo || excecaoVencendo(e));
  const { paginatedItems, safePage } = usePagination(filtered, page, pageSize);

  // Counters
  const counts = useMemo(() => ({
    pendentes: list.filter(tabFilter.pendentes).length,
    aprovadas: list.filter(tabFilter.aprovadas).length,
    rejeitadas: list.filter(tabFilter.rejeitadas).length,
    expiradas: list.filter(tabFilter.expiradas).length,
    total: list.length,
  }), [list]);

  // Filtered collaborators/profiles for combobox
  const filteredColabs = useMemo(() => {
    const arr = (colaboradores ?? []) as any[];
    if (!formColabSearch.trim()) return arr.slice(0, 50);
    const s = formColabSearch.toLowerCase();
    return arr.filter((c: any) => c.nome.toLowerCase().includes(s) || (c.email || "").toLowerCase().includes(s)).slice(0, 50);
  }, [colaboradores, formColabSearch]);

  const filteredPerfis = useMemo(() => {
    const arr = ((perfisAcesso ?? []) as any[]).filter((p: any) => p.ativo);
    if (!formPerfilSearch.trim()) return arr.slice(0, 50);
    const s = formPerfilSearch.toLowerCase();
    return arr.filter((p: any) => p.nome.toLowerCase().includes(s)).slice(0, 50);
  }, [perfisAcesso, formPerfilSearch]);

  const resetForm = () => {
    setFormTipoExcecao("acesso"); setFormColabId(""); setFormPerfilId(""); setFormColabSearch(""); setFormPerfilSearch("");
    setFormJustificativa(""); setFormValidade("");
  };

  const handleCreate = async () => {
    if (!formJustificativa.trim()) { toast({ title: "Justificativa é obrigatória", variant: "destructive" }); return; }
    if (!formColabId) { toast({ title: "Selecione um colaborador", variant: "destructive" }); return; }
    if (formTipoExcecao === "manter_ativo" && !formValidade) { toast({ title: "Validade é obrigatória para exceções do tipo Manter Ativo", variant: "destructive" }); return; }
    const selectedColab = (colaboradores as any[])?.find((c: any) => c.id === formColabId);
    const selectedPerfil = (perfisAcesso as any[])?.find((p: any) => p.id === formPerfilId);

    const { error } = await supabase.from("excecoes").insert({
      tipo_excecao: formTipoExcecao,
      colaborador_id: formColabId || null,
      colaborador_nome: selectedColab?.nome || null,
      perfil_id: formTipoExcecao === "acesso" ? (formPerfilId || null) : null,
      perfil_solicitado: formTipoExcecao === "acesso" ? (selectedPerfil?.nome || null) : null,
      justificativa: formJustificativa.trim(),
      solicitante: profile?.nome || profile?.email || "Sistema",
      validade: formValidade || null,
    } as any);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Exceção solicitada" });

    // Notify admins about the new exception
    const { data: adminRoles } = await supabase.from("user_roles").select("user_id").eq("role", "admin");
    if (adminRoles && adminRoles.length > 0) {
      const adminIds = adminRoles.map((r: any) => r.user_id);
      const { data: adminProfiles } = await supabase.from("profiles").select("email").in("id", adminIds);
      for (const ap of (adminProfiles || [])) {
        sendNotificationEmail("excecao_criada", {
          destinatario_email: ap.email,
          colaborador_nome: selectedColab?.nome || "—",
          tipo_excecao: formTipoExcecao,
          perfil: selectedPerfil?.nome || undefined,
          justificativa: formJustificativa.trim(),
          solicitante: profile?.nome || profile?.email || "Sistema",
          validade: formValidade || undefined,
        });
      }
    }

    qc.invalidateQueries({ queryKey: ["excecoes"] });
    setDialogOpen(false);
  };

  // Decisão transacional no banco (RPC excecao_decidir): anti-auto-aprovação, atribuição do
  // perfil e enfileiramento pelo acesso efetivo — o Órigo Agente executa.
  const handleDecision = async () => {
    if (!decisionDialog) return;
    setProcessing(true);
    const { id, action } = decisionDialog;
    try {
      const { data, error } = await supabase.rpc("excecao_decidir", { p_id: id, p_decisao: action, p_comentario: decisionComment || null });
      const r = (data ?? {}) as Record<string, any>;
      if (error || r.ok === false) throw new Error(error?.message || r.error || "Falha ao decidir");
      toast({ title: action === "aprovada" ? "Exceção aprovada" : "Exceção rejeitada", description: r.enfileirados ? `${r.enfileirados} concessão(ões) enfileirada(s) para o agente` : undefined });

      // notifica o solicitante (best-effort)
      const excecao = (excecoes as any[])?.find((e: any) => e.id === id);
      if (excecao?.solicitante) {
        const { data: solProfile } = await supabase.from("profiles").select("email").eq("nome", excecao.solicitante).limit(1);
        const solEmail = solProfile?.[0]?.email || excecao.solicitante;
        if (solEmail && solEmail.includes("@")) {
          sendNotificationEmail("excecao_decidida", {
            destinatario_email: solEmail, colaborador_nome: excecao.colaborador_nome || "—", status: action,
            aprovador: profile?.nome || profile?.email || "Sistema", comentario: decisionComment || undefined,
          });
        }
      }
    } catch (err: any) {
      toast({ title: "Não foi possível decidir", description: err.message, variant: "destructive" });
    } finally {
      setProcessing(false);
      setDecisionDialog(null);
      setDecisionComment("");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exceções de Acesso"
        description="Concessões fora da regra e bypass de desativação com justificativa e aprovação"
        actions={<>
          <div className="flex gap-2">
            {canEdit && (
              <Button
                variant="outline"
                onClick={async () => {
                  setExpiring(true);
                  const { data, error } = await invokeFunction("expire-access-exceptions", {});
                  setExpiring(false);
                  if (error) toast({ title: "Erro", description: error, variant: "destructive" });
                  else toast({ title: "Expiração concluída", description: `${data?.expiradas ?? 0} exceções expiradas, ${data?.acoesGeradas ?? 0} ações Entra ID geradas` });
                  qc.invalidateQueries({ queryKey: ["excecoes"] });
                }}
                disabled={expiring}
              >
                <RefreshCw className={`mr-1 h-4 w-4 ${expiring ? "animate-spin" : ""}`} />
                Expirar vencidas
              </Button>
            )}
            {canEdit && <Button onClick={() => { resetForm(); setDialogOpen(true); }}><Plus className="mr-1 h-4 w-4" />Nova Exceção</Button>}
          </div>
        </>}
      />


<MetricStrip items={[
        { label: "Pendentes", value: counts.pendentes, tone: counts.pendentes ? "warning" : "default", active: tab === "pendentes", onClick: () => setTab("pendentes") },
        { label: "Aprovadas", value: counts.aprovadas, tone: "primary", active: tab === "aprovadas", onClick: () => setTab("aprovadas") },
        { label: "Rejeitadas", value: counts.rejeitadas, active: tab === "rejeitadas", onClick: () => setTab("rejeitadas") },
        { label: "Expiradas", value: counts.expiradas, active: tab === "expiradas", onClick: () => setTab("expiradas") },
      ]} />

      <FilterBar
        search={<SearchInput placeholder="Colaborador, solicitante ou perfil…" value={search} onValueChange={(value) => { setSearch(value); setPage(1); }} />}
        activeFilters={[...(search ? [{ key: "q", label: `Busca: ${search}`, onRemove: () => setSearch("") }] : []), ...(soVencendo ? [{ key: "vencendo", label: "Vencendo em 15 dias", onRemove: () => setSoVencendo(false) }] : [])]}
        onClear={() => setFilters({ q: "", pendencia: "" })} resultCount={filtered.length} resultLabel="exceção(ões)"
      />

      <Tabs value={tab} onValueChange={(v) => { setTab(v as TabKey); setPage(1); }}>
        <TabsList>
          <TabsTrigger value="pendentes">Pendentes ({counts.pendentes})</TabsTrigger>
          <TabsTrigger value="aprovadas">Aprovadas ({counts.aprovadas})</TabsTrigger>
          <TabsTrigger value="rejeitadas">Rejeitadas ({counts.rejeitadas})</TabsTrigger>
          <TabsTrigger value="expiradas">Expiradas ({counts.expiradas})</TabsTrigger>
          <TabsTrigger value="todas">Todas ({counts.total})</TabsTrigger>
        </TabsList>
        {(["pendentes", "aprovadas", "rejeitadas", "expiradas", "todas"] as TabKey[]).map((t) => (
          <TabsContent key={t} value={t} className="mt-4">
            <Card><CardContent className="p-0">
              {isLoading ? <div className="p-4 space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div> : (
                <table data-thide="2 7" data-mhide="1 2 5 7 8" className="w-full text-sm"><thead><tr className="border-b text-left text-muted-foreground">
                  <th className="p-4 font-medium">Tipo</th>
                  <th className="p-4 font-medium">Solicitante</th><th className="p-4 font-medium">Colaborador</th>
                  <th className="p-4 font-medium">Perfil</th><th className="p-4 font-medium">Justificativa</th>
                  <th className="p-4 font-medium">Status</th><th className="p-4 font-medium">Solicitado em</th>
                  <th className="p-4 font-medium">Validade</th>
                  {t === "pendentes" && <th className="p-4 font-medium">Ações</th>}
                </tr></thead><tbody>
                  {paginatedItems.map((ex: any) => {
                    const tipo = tipoExcecaoLabels[ex.tipo_excecao] || tipoExcecaoLabels.acesso;
                    return (
                      <tr key={ex.id} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-4">
                          <Badge variant="outline" className={tipo.class}>{tipo.label}</Badge>
                        </td>
                        <td className="p-4 font-medium">{ex.solicitante}</td>
                        <td className="p-4 text-primary">{ex.colaborador_nome || "—"}</td>
                        <td className="p-4 text-muted-foreground">{ex.tipo_excecao === "manter_ativo" ? "—" : (ex.perfil_solicitado || ex.perfis_acesso?.nome || "—")}</td>
                        <td className="p-4 text-muted-foreground text-xs max-w-[200px] truncate" title={ex.justificativa}>{ex.justificativa}</td>
                        <td className="p-4">
                          <Badge variant="outline" className={statusColors[ex._expired ? "expirada" : ex.status]}>
                            {({ pendente: "Pendente", aprovada: "Aprovada", rejeitada: "Rejeitada", expirada: "Expirada" } as Record<string, string>)[ex._expired ? "expirada" : ex.status] || ex.status}
                          </Badge>
                        </td>
                        <td className="p-4 text-muted-foreground text-xs">{new Date(ex.created_at).toLocaleDateString("pt-BR")}</td>
                        <td className="p-4 text-muted-foreground text-xs">{ex.validade ? new Date(ex.validade).toLocaleDateString("pt-BR") : "—"}</td>
                        {t === "pendentes" && (
                          <td className="p-4"><div className="flex gap-1">
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-success" title="Aprovar"
                              onClick={() => setDecisionDialog({ id: ex.id, action: "aprovada", colabId: ex.colaborador_id, perfilId: ex.perfil_id, tipoExcecao: ex.tipo_excecao })}>
                              <Check className="h-3 w-3" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" title="Rejeitar"
                              onClick={() => setDecisionDialog({ id: ex.id, action: "rejeitada", tipoExcecao: ex.tipo_excecao })}>
                              <X className="h-3 w-3" />
                            </Button>
                          </div></td>
                        )}
                      </tr>
                    );
                  })}
                  {paginatedItems.length === 0 && <tr><td colSpan={9}><EmptyState message="Nenhuma exceção." /></td></tr>}
                </tbody></table>
              )}
            </CardContent></Card>
            <TablePagination totalItems={filtered.length} pageSize={pageSize} currentPage={safePage} onPageChange={setPage} onPageSizeChange={(s) => { setPageSize(s); setPage(1); }} />
          </TabsContent>
        ))}
      </Tabs>

      {/* New Exception Dialog */}
      <Sheet open={dialogOpen} onOpenChange={setDialogOpen}>
        <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-lg">
          <SheetHeader className="mb-5">
            <SheetTitle>Nova Exceção</SheetTitle>
            <DialogDescription>Solicite uma exceção para um colaborador</DialogDescription>
          </SheetHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Exceção</Label>
              <Select value={formTipoExcecao} onValueChange={(v) => { setFormTipoExcecao(v); if (v === "manter_ativo") { setFormPerfilId(""); setFormPerfilSearch(""); } }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="acesso">Concessão de Acesso</SelectItem>
                  <SelectItem value="manter_ativo">Manter Ativo (bypass de desativação)</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                {formTipoExcecao === "acesso" 
                  ? "Concede um perfil de acesso extra fora da regra padrão." 
                  : "Impede o sistema de desativar/revogar acessos do colaborador durante o período de validade."}
              </p>
            </div>
            <div className="space-y-2">
              <Label>Colaborador *</Label>
              <Input placeholder="Buscar colaborador..." value={formColabSearch} onChange={(e) => { setFormColabSearch(e.target.value); setFormColabId(""); }} />
              {formColabSearch && !formColabId && (
                <div className="border rounded-md max-h-32 overflow-y-auto">
                  {filteredColabs.map((c: any) => (
                    <button key={c.id} className="w-full text-left px-3 py-1.5 hover:bg-muted text-sm" onClick={() => { setFormColabId(c.id); setFormColabSearch(c.nome); }}>
                      {c.nome} <span className="text-muted-foreground">({c.email || c.matricula || "—"})</span>
                    </button>
                  ))}
                  {filteredColabs.length === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">Nenhum resultado</p>}
                </div>
              )}
              {formColabId && <p className="text-xs text-success">✓ Selecionado</p>}
            </div>
            {formTipoExcecao === "acesso" && (
              <div className="space-y-2">
                <Label>Perfil solicitado</Label>
                <Input placeholder="Buscar perfil..." value={formPerfilSearch} onChange={(e) => { setFormPerfilSearch(e.target.value); setFormPerfilId(""); }} />
                {formPerfilSearch && !formPerfilId && (
                  <div className="border rounded-md max-h-32 overflow-y-auto">
                    {filteredPerfis.map((p: any) => (
                      <button key={p.id} className="w-full text-left px-3 py-1.5 hover:bg-muted text-sm" onClick={() => { setFormPerfilId(p.id); setFormPerfilSearch(p.nome); }}>
                        {p.nome} <Badge variant="outline" className="ml-2 text-[10px]">{p.tipo.charAt(0).toUpperCase() + p.tipo.slice(1)}</Badge>
                      </button>
                    ))}
                    {filteredPerfis.length === 0 && <p className="px-3 py-2 text-xs text-muted-foreground">Nenhum resultado</p>}
                  </div>
                )}
                {formPerfilId && <p className="text-xs text-success">✓ Selecionado</p>}
              </div>
            )}
            <div className="space-y-2"><Label>Justificativa *</Label><Textarea value={formJustificativa} onChange={(e) => setFormJustificativa(e.target.value)} rows={3} placeholder="Motivo da exceção..." /></div>
            <div className="space-y-2">
              <Label>Validade {formTipoExcecao === "manter_ativo" ? "*" : ""}</Label>
              <Input type="date" value={formValidade} onChange={(e) => setFormValidade(e.target.value)} />
              {formTipoExcecao === "manter_ativo" && <p className="text-xs text-muted-foreground">Após esta data, a exceção expira e o sistema poderá desativar o colaborador normalmente.</p>}
            </div>
          </div>
          <SheetFooter className="mt-6 gap-2"><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button onClick={handleCreate}>Solicitar</Button></SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Decision Confirmation Dialog */}
      <Dialog open={!!decisionDialog} onOpenChange={(open) => { if (!open) { setDecisionDialog(null); setDecisionComment(""); } }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{decisionDialog?.action === "aprovada" ? "Aprovar Exceção" : "Rejeitar Exceção"}</DialogTitle>
            <DialogDescription>
              {decisionDialog?.action === "aprovada"
                ? decisionDialog?.tipoExcecao === "manter_ativo"
                  ? "Ao aprovar, o colaborador ficará protegido contra desativação automática até a data de validade."
                  : "Ao aprovar, o perfil será atribuído ao colaborador e os acessos serão provisionados no Entra ID."
                : "Ao rejeitar, a exceção será marcada como rejeitada e nenhuma ação será tomada."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label>Comentário (opcional)</Label>
            <Textarea value={decisionComment} onChange={(e) => setDecisionComment(e.target.value)} rows={2} placeholder="Adicione um comentário sobre sua decisão..." />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDecisionDialog(null); setDecisionComment(""); }} disabled={processing}>Cancelar</Button>
            <Button
              variant={decisionDialog?.action === "aprovada" ? "default" : "destructive"}
              onClick={handleDecision}
              disabled={processing}
            >
              {processing ? "Processando..." : decisionDialog?.action === "aprovada" ? "Confirmar Aprovação" : "Confirmar Rejeição"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

