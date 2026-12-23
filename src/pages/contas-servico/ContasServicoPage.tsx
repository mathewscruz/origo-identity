import { useColumnVisibility } from "@/components/ColumnToggle";
import { useDeferredValue } from "react";
import { IdentityAvatar } from "@/components/identity/IdentityCells";
import { useMemo, useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, Plus, Search, Pencil, Power, RefreshCcw, CheckCircle2, Loader2, UserCheck, KeyRound, AppWindow } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import PageHeader from "@/components/PageHeader";
import MetricStrip from "@/components/MetricStrip";
import DetailPanel from "@/components/DetailPanel";
import { Checkbox } from "@/components/ui/checkbox";
import { Sheet, SheetContent, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import EmptyState from "@/components/EmptyState";
import { AutoUpdatedHint } from "@/components/AutoUpdatedHint";
import ColaboradorPicker from "@/components/ColaboradorPicker";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import ConfirmImpactDialog from "@/components/ConfirmImpactDialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { useCanEdit } from "@/hooks/useRole";
import { useParametro } from "@/hooks/useOrigoData";
import { revalidacaoVencida, semDono, diasDesdeRevalidacao } from "@/lib/contasServico";
import { matchesSearch } from "@/lib/search";
import FilterBar from "@/components/filters/FilterBar";
import SearchInput from "@/components/filters/SearchInput";
import SearchableSelect from "@/components/filters/SearchableSelect";
import useFilterParams from "@/hooks/useFilterParams";

type Conta = {
  id: string; nome: string; email: string | null; sam_account_name: string | null; finalidade: string | null; sistemas: string | null;
  criticidade: string; dono_colaborador_id: string | null; ultima_revalidacao: string | null; ativo: boolean; entra_ativo: boolean | null;
  ultimo_login: string | null; verificado_em: string | null; verificacao_detalhe: string | null; created_at: string;
};

const CRIT: Record<string, string> = { baixa: "Baixa", media: "Média", alta: "Alta", critica: "Crítica" };
const fmt = (d: string | null) => (d ? new Date(d).toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "—");
const vazio = { nome: "", email: "", sam_account_name: "", finalidade: "", sistemas: "", criticidade: "media", dono_colaborador_id: "" };

export default function ContasServicoPage() {
  const cols = useColumnVisibility("contas", [
    { key: "dono", label: "Dono", index: 2 }, { key: "reval", label: "Revalidação", index: 3 }, { key: "entra", label: "Entra", index: 4 },
  ]);
  const { id } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { toast } = useToast();
  const { profile } = useAuth();
  const canEdit = useCanEdit();
  const dias = Number(useParametro("conta_servico_revalidacao_dias", "90")) || 90;
  const { values: filterValues, setFilter } = useFilterParams({ q: "", filtro: "todas", dono: "todos", criticidade: "todos" });
  const busca = filterValues.q;
  const buscaDeferida = useDeferredValue(busca);
  const [urlParams, setUrlParams] = useSearchParams();
  const FILTROS = ["todas", "ativas", "inativas", "sem_dono", "vencidas", "divergentes"] as const;
  type Filtro = (typeof FILTROS)[number];
  const filtro: Filtro = (FILTROS as readonly string[]).includes(filterValues.filtro) ? (filterValues.filtro as Filtro) : "todas";
  const setFiltro = (f: Filtro) => setFilter("filtro", f);
  const [form, setForm] = useState<typeof vazio | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [desativar, setDesativar] = useState<Conta | null>(null);
  const [motivo, setMotivo] = useState("");
  const [selecionadas, setSelecionadas] = useState<Set<string>>(new Set());
  const [donoLote, setDonoLote] = useState<{ id: string; nome: string } | null>(null);
  const [salvandoLote, setSalvandoLote] = useState(false);
  const toggleSel = (cid: string) => setSelecionadas((prev) => { const n = new Set(prev); if (n.has(cid)) n.delete(cid); else n.add(cid); return n; });

  const { data: contas, isLoading } = useQuery({
    queryKey: ["contas_servico"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contas_servico").select("*").order("nome");
      if (error) throw error;
      return data as Conta[];
    },
    refetchInterval: 30000,
  });
  const donoIds = useMemo(() => [...new Set((contas ?? []).map((c) => c.dono_colaborador_id).filter(Boolean))] as string[], [contas]);
  const { data: donos } = useQuery({
    queryKey: ["contas_servico_donos", donoIds.join(",")],
    enabled: donoIds.length > 0,
    queryFn: async () => (await supabase.from("colaboradores").select("id, nome, email").in("id", donoIds)).data ?? [],
  });
  const donoNome = (cid: string | null) => (cid ? donos?.find((d) => d.id === cid)?.nome ?? "…" : null);

  const list = contas ?? [];
  const filtered = list.filter((c) => {
    if (!matchesSearch(buscaDeferida, c.nome, c.email, c.sam_account_name, c.finalidade, c.sistemas)) return false;
    if (filterValues.dono !== "todos" && c.dono_colaborador_id !== filterValues.dono) return false;
    if (filterValues.criticidade !== "todos" && c.criticidade !== filterValues.criticidade) return false;
    if (filtro === "ativas" && !c.ativo) return false;
    if (filtro === "inativas" && c.ativo) return false;
    if (filtro === "sem_dono" && !semDono(c)) return false;
    if (filtro === "vencidas" && !revalidacaoVencida(c, dias)) return false;
    if (filtro === "divergentes" && !(c.entra_ativo !== null && c.entra_ativo !== c.ativo)) return false;
    return true;
  });
  const aberto = id ? list.find((c) => c.id === id) : null;

  useEffect(() => { if (id && contas && !aberto) navigate({ pathname: "/contas-servico", search: urlParams.toString() }, { replace: true }); }, [id, contas, aberto, navigate]);

  const refresh = () => qc.invalidateQueries({ queryKey: ["contas_servico"] });
  const openNew = () => { setEditId(null); setForm({ ...vazio }); };
  const openEdit = (c: Conta) => { setEditId(c.id); setForm({ nome: c.nome, email: c.email ?? "", sam_account_name: c.sam_account_name ?? "", finalidade: c.finalidade ?? "", sistemas: c.sistemas ?? "", criticidade: c.criticidade, dono_colaborador_id: c.dono_colaborador_id ?? "" }); };

  const salvar = async () => {
    if (!form) return;
    setSaving(true);
    const { data, error } = await supabase.rpc("conta_servico_salvar", { p_id: editId, p_dados: form, p_operador: profile?.email ?? null });
    setSaving(false);
    const r = (data ?? {}) as Record<string, any>;
    if (error || r.ok === false) { toast({ title: "Não foi possível salvar", description: error?.message || r.error, variant: "destructive" }); return; }
    toast({ title: editId ? "Conta atualizada" : "Conta cadastrada", description: r.conta_enfileirada ? "Criação da conta enviada ao Hermes" : undefined });
    setForm(null); refresh();
  };

  const alterarStatus = async (c: Conta, ativo: boolean) => {
    const { data, error } = await supabase.rpc("conta_servico_alterar_status", { p_id: c.id, p_ativo: ativo, p_operador: profile?.email ?? null, p_motivo: ativo ? "Reativada no painel" : motivo });
    const r = (data ?? {}) as Record<string, any>;
    if (error || r.ok === false) { toast({ title: "Não foi possível alterar", description: error?.message || r.error, variant: "destructive" }); return; }
    toast({ title: ativo ? "Reativação enviada ao Hermes" : "Desativação enviada ao Hermes", description: ativo ? "Aguarda aprovação na Fila" : undefined });
    setDesativar(null); setMotivo(""); refresh();
  };

  const definirDonoLote = async () => {
    if (!donoLote || selecionadas.size === 0) return;
    setSalvandoLote(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase as any).rpc("conta_servico_definir_dono_lote", { p_ids: [...selecionadas], p_dono: donoLote.id, p_operador: profile?.email ?? null });
    setSalvandoLote(false);
    const r = (data ?? {}) as Record<string, any>;
    if (error || r.ok === false) { toast({ title: "Não foi possível definir o dono", description: error?.message || r.error, variant: "destructive" }); return; }
    toast({ title: `${r.atualizadas} conta(s) agora têm dono`, description: donoLote.nome });
    setSelecionadas(new Set()); setDonoLote(null); refresh();
    qc.invalidateQueries({ queryKey: ["governance_gaps"] }); qc.invalidateQueries({ queryKey: ["precisa_de_voce"] });
  };

  const revalidar = async (c: Conta) => {
    const { data, error } = await supabase.rpc("conta_servico_revalidar", { p_id: c.id, p_operador: profile?.email ?? null });
    const r = (data ?? {}) as Record<string, any>;
    if (error || r.ok === false) { toast({ title: "Erro", description: error?.message || r.error, variant: "destructive" }); return; }
    toast({ title: "Conta revalidada" }); refresh();
  };

  const entraBadge = (c: Conta) => {
    if (c.entra_ativo === null) return <span className="text-xs text-muted-foreground">{c.verificado_em ? "Não encontrada" : "Aguardando Hermes"}</span>;
    const div = c.entra_ativo !== c.ativo;
    return <Badge variant="outline" className={div ? "border-warning/40 text-warning" : "text-muted-foreground"}>{c.entra_ativo ? "Ativa" : "Desabilitada"}{div ? " · divergente" : ""}</Badge>;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Contas de serviço"
        description={<>Contas usadas por sistemas e integrações. Cada uma tem um dono que revalida a cada {dias} dias; não seguem entrada/saída do RH. <AutoUpdatedHint tasks="sync-service-accounts" /></>}
        actions={canEdit ? <Button onClick={openNew}><Plus className="mr-1 h-4 w-4" />Nova conta</Button> : undefined}
      />

      <MetricStrip loading={isLoading} items={[
        { label: "Ativas", value: list.filter((c) => c.ativo).length, tone: "primary", active: filtro === "ativas", onClick: () => setFiltro(filtro === "ativas" ? "todas" : "ativas") },
        { label: "Sem dono", value: list.filter(semDono).length, tone: "danger", active: filtro === "sem_dono", onClick: () => setFiltro(filtro === "sem_dono" ? "todas" : "sem_dono") },
        { label: "Revalidação vencida", value: list.filter((c) => revalidacaoVencida(c, dias)).length, tone: "warning", active: filtro === "vencidas", onClick: () => setFiltro(filtro === "vencidas" ? "todas" : "vencidas") },
        { label: "Divergentes no Entra", value: list.filter((c) => c.entra_ativo !== null && c.entra_ativo !== c.ativo).length, tone: "warning", active: filtro === "divergentes", onClick: () => setFiltro(filtro === "divergentes" ? "todas" : "divergentes") },
      ]} />

      <FilterBar
        search={<SearchInput placeholder="Nome, e-mail, login ou finalidade…" value={busca} onValueChange={(value) => setFilter("q", value)} />}
        filters={<>
          <Select value={filtro} onValueChange={(value) => setFiltro(value as Filtro)}><SelectTrigger className="w-52"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todas">Todas</SelectItem><SelectItem value="ativas">Ativas</SelectItem><SelectItem value="inativas">Desativadas</SelectItem><SelectItem value="sem_dono">Sem dono</SelectItem><SelectItem value="vencidas">Revalidação vencida</SelectItem><SelectItem value="divergentes">Divergentes no Entra</SelectItem></SelectContent></Select>
          <Select value={filterValues.criticidade} onValueChange={(value) => setFilter("criticidade", value)}><SelectTrigger className="w-44"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Toda criticidade</SelectItem>{Object.entries(CRIT).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select>
          {cols.menu}
        </>}
        advanced={<SearchableSelect value={filterValues.dono} onValueChange={(value) => setFilter("dono", value)} options={[{ value: "todos", label: "Todos os donos" }, ...(donos ?? []).map((d) => ({ value: d.id, label: d.nome, description: d.email }))]} placeholder="Todos os donos" searchPlaceholder="Buscar dono…" />}
        activeFilters={[
          ...(busca ? [{ key: "q", label: `Busca: ${busca}`, onRemove: () => setFilter("q", "") }] : []),
          ...(filtro !== "todas" ? [{ key: "filtro", label: { ativas: "Ativas", inativas: "Desativadas", sem_dono: "Sem dono", vencidas: "Revalidação vencida", divergentes: "Divergentes no Entra" }[filtro] ?? filtro, onRemove: () => setFiltro("todas") }] : []),
          ...(filterValues.criticidade !== "todos" ? [{ key: "criticidade", label: `Criticidade: ${CRIT[filterValues.criticidade] ?? filterValues.criticidade}`, onRemove: () => setFilter("criticidade", "todos") }] : []),
          ...(filterValues.dono !== "todos" ? [{ key: "dono", label: `Dono: ${donoNome(filterValues.dono) ?? filterValues.dono}`, onRemove: () => setFilter("dono", "todos") }] : []),
        ]}
        onClear={() => { setFilter("q", ""); setFilter("filtro", "todas"); setFilter("dono", "todos"); setFilter("criticidade", "todos"); }}
        resultCount={filtered.length} resultLabel="conta(s)"
      />

      {canEdit && selecionadas.size > 0 && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 px-4 py-3">
          <span className="text-sm font-medium">{selecionadas.size} conta(s) selecionada(s)</span>
          <div className="min-w-[240px] flex-1 sm:max-w-sm"><ColaboradorPicker value={donoLote?.id ?? null} onChange={(c) => setDonoLote(c ? { id: c.id, nome: c.nome } : null)} placeholder="Escolha o dono..." /></div>
          <Button onClick={definirDonoLote} disabled={!donoLote || salvandoLote}>{salvandoLote ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <UserCheck className="mr-1 h-4 w-4" />}Definir dono</Button>
          <Button variant="ghost" onClick={() => { setSelecionadas(new Set()); setDonoLote(null); }}>Limpar seleção</Button>
        </div>
      )}

      <div className="flex items-start gap-5">
      <Card className="min-w-0 flex-1"><CardContent className="p-0">
        {isLoading ? <div className="space-y-3 p-4">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div> : (
          <div className="max-h-[70vh] overflow-auto">{cols.styleTag}<table data-cols="contas" className="w-full text-sm">
            <thead className="sticky top-0 z-10 bg-card"><tr className="border-b text-left text-xs uppercase tracking-wider text-muted-foreground">
              <th className="px-4 py-2.5 font-medium">Conta</th><th className="hidden px-4 py-2.5 font-medium md:table-cell">Dono</th>
              <th className="hidden px-4 py-2.5 font-medium lg:table-cell">Revalidação</th><th className="hidden px-4 py-2.5 font-medium md:table-cell">Entra</th>
              <th className="px-4 py-2.5 font-medium">Situação</th>
            </tr></thead>
            <tbody>
              {filtered.length === 0 && <tr><td colSpan={5}><EmptyState message="Nenhuma conta de serviço encontrada." /></td></tr>}
              {filtered.map((c) => (
                <tr key={c.id} className={`cursor-pointer border-b last:border-0 hover:bg-muted/50 ${aberto?.id === c.id ? "bg-primary/5" : ""}`} onClick={() => navigate({ pathname: `/contas-servico/${c.id}`, search: urlParams.toString() })}>
                  <td className="px-4 py-2.5"><div className="flex items-center gap-2.5">{canEdit && <Checkbox aria-label={`Selecionar ${c.nome}`} checked={selecionadas.has(c.id)} onClick={(e) => e.stopPropagation()} onCheckedChange={() => toggleSel(c.id)} />}<IdentityAvatar nome={c.nome} className="rounded-lg" /><div className="min-w-0"><div className="font-medium text-primary">{c.nome}</div><div className="truncate text-xs text-muted-foreground">{c.email || c.sam_account_name || "—"}</div></div></div></td>
                  <td className="hidden px-4 py-2.5 md:table-cell">{donoNome(c.dono_colaborador_id) ?? <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">⚠ Sem dono</span>}</td>
                  <td className="hidden px-4 py-2.5 lg:table-cell">{revalidacaoVencida(c, dias) ? <span className="font-medium text-warning">Vencida ({diasDesdeRevalidacao(c)}d)</span> : <span className="text-muted-foreground">{fmt(c.ultima_revalidacao)}</span>}</td>
                  <td className="hidden px-4 py-2.5 md:table-cell">{entraBadge(c)}</td>
                  <td className="px-4 py-2.5"><Badge variant={c.ativo ? "default" : "secondary"}>{c.ativo ? "Ativa" : "Desativada"}</Badge></td>
                </tr>
              ))}
            </tbody>
          </table></div>
        )}
      </CardContent></Card>

      {aberto && (
        <DetailPanel onClose={() => navigate({ pathname: "/contas-servico", search: urlParams.toString() })}>
          <>
            <p className="flex items-center gap-2 pr-8 text-lg font-semibold"><Bot className="h-4 w-4 text-primary" />{aberto.nome}</p>
            <div className="mb-4 mt-1"><Badge variant={aberto.ativo ? "default" : "secondary"}>{aberto.ativo ? "Ativa" : "Desativada"}</Badge></div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs text-muted-foreground">Login</dt><dd>{aberto.sam_account_name || "—"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">E-mail</dt><dd className="break-all">{aberto.email || "—"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Dono</dt><dd>{donoNome(aberto.dono_colaborador_id) ?? <span className="inline-flex items-center gap-1 rounded-full bg-destructive/10 px-2 py-0.5 text-xs font-medium text-destructive">⚠ Sem dono</span>}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Criticidade</dt><dd>{CRIT[aberto.criticidade] ?? aberto.criticidade}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-muted-foreground">Finalidade</dt><dd>{aberto.finalidade || "—"}</dd></div>
              <div className="col-span-2"><dt className="text-xs text-muted-foreground">Sistemas que usa</dt><dd>{aberto.sistemas || "—"}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Última revalidação</dt><dd>{fmt(aberto.ultima_revalidacao)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Último login</dt><dd>{fmt(aberto.ultimo_login)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">No Entra</dt><dd>{entraBadge(aberto)}</dd></div>
              <div><dt className="text-xs text-muted-foreground">Verificada pelo Hermes</dt><dd>{fmt(aberto.verificado_em)}</dd></div>
              {aberto.verificacao_detalhe && <div className="col-span-2 text-xs text-warning">{aberto.verificacao_detalhe}</div>}
            </dl>
            {canEdit && <div className="mt-6 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={() => openEdit(aberto)}><Pencil className="mr-1 h-3 w-3" />Editar</Button>
              {aberto.ativo && <Button variant="outline" size="sm" onClick={() => revalidar(aberto)}><CheckCircle2 className="mr-1 h-3 w-3" />Revalidar</Button>}
              {aberto.ativo
                ? <Button variant="outline" size="sm" className="text-destructive" onClick={() => setDesativar(aberto)}><Power className="mr-1 h-3 w-3" />Desativar</Button>
                : <Button variant="outline" size="sm" onClick={() => alterarStatus(aberto, true)}><RefreshCcw className="mr-1 h-3 w-3" />Reativar</Button>}
            </div>}
          </>
        </DetailPanel>
      )}
      </div>

      <Sheet open={!!form} onOpenChange={(o) => !o && setForm(null)}>
        <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto sm:max-w-lg">
          <SheetHeader className="mb-5"><SheetTitle>{editId ? "Editar conta de serviço" : "Nova conta de serviço"}</SheetTitle></SheetHeader>
          {form && <div className="flex-1 space-y-4">
            <div className="space-y-2"><Label>Nome *</Label><Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Login {editId ? "" : "*"}</Label><Input value={form.sam_account_name} disabled={!!editId} onChange={(e) => setForm({ ...form, sam_account_name: e.target.value.trim() })} placeholder="svc_sistema" /></div>
              <div className="space-y-2"><Label>E-mail</Label><Input value={form.email} disabled={!!editId} onChange={(e) => setForm({ ...form, email: e.target.value.trim() })} /></div>
            </div>
            <div className="space-y-2"><Label>Dono responsável</Label>
              <ColaboradorPicker value={form.dono_colaborador_id || null} onChange={(c) => setForm({ ...form, dono_colaborador_id: c?.id ?? "" })} placeholder="Selecione o dono..." />
            </div>
            <div className="space-y-2"><Label>Finalidade</Label><Textarea rows={2} value={form.finalidade} onChange={(e) => setForm({ ...form, finalidade: e.target.value })} placeholder="Para que serve esta conta" /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Sistemas que usa</Label><Input value={form.sistemas} onChange={(e) => setForm({ ...form, sistemas: e.target.value })} /></div>
              <div className="space-y-2"><Label>Criticidade</Label>
                <Select value={form.criticidade} onValueChange={(v) => setForm({ ...form, criticidade: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(CRIT).map(([k, v]) => <SelectItem key={k} value={k}>{v}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
            {!editId && <p className="text-xs text-muted-foreground">O Hermes cria a conta no diretório depois de salvar.</p>}
          </div>}
          <SheetFooter className="mt-6 gap-2"><Button variant="outline" onClick={() => setForm(null)}>Cancelar</Button><Button onClick={salvar} disabled={saving}>{saving && <Loader2 className="mr-1 h-4 w-4 animate-spin" />}Salvar</Button></SheetFooter>
        </SheetContent>
      </Sheet>

      <ConfirmImpactDialog
        open={!!desativar}
        onOpenChange={(o) => { if (!o) { setDesativar(null); setMotivo(""); } }}
        title={`Desativar ${desativar?.nome ?? "conta"}?`}
        description="O pedido vai para o Hermes executar. O histórico da conta é mantido."
        impacts={[
          { icon: Power, title: "Desabilita a conta no diretório", detail: desativar?.email ?? desativar?.sam_account_name ?? undefined },
          { icon: KeyRound, title: "Remove os acessos da conta", detail: "Grupos, licenças e aplicações são retirados." },
          { icon: AppWindow, title: "Integrações que usam a conta param de funcionar", detail: desativar?.sistemas || "Nenhum sistema informado no cadastro." },
        ]}
        confirmLabel="Desativar"
        confirmIcon={Power}
        confirmDisabled={motivo.trim().length < 5}
        onConfirm={() => desativar && alterarStatus(desativar, false)}
      >
        <div className="space-y-2"><Label htmlFor="motivo-desativar">Motivo *</Label><Input id="motivo-desativar" value={motivo} onChange={(e) => setMotivo(e.target.value)} placeholder="Ex.: integração descontinuada" /></div>
      </ConfirmImpactDialog>
    </div>
  );
}
