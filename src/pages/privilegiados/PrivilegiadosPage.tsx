import { LoadingSkeleton, TableSkeletonRows } from "@/components/LoadingSkeleton";
import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Crown, Search, Shield, ShieldAlert, Users, Link as LinkIcon, Plus, Trash2, KeyRound } from "lucide-react";
import { AutoUpdatedHint } from "@/components/AutoUpdatedHint";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import TablePagination from "@/components/TablePagination";
import EmptyState from "@/components/EmptyState";
import PageHeader from "@/components/PageHeader";
import MetricStrip from "@/components/MetricStrip";
import DetailPanel from "@/components/DetailPanel";
import { matchesSearch } from "@/lib/search";
import FilterBar from "@/components/filters/FilterBar";
import SearchInput from "@/components/filters/SearchInput";
import useFilterParams from "@/hooks/useFilterParams";

const PAGE_SIZE = 15;

function relativeTime(iso?: string | null) {
  if (!iso) return "Nunca";
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return `há ${h}h`;
  const d = Math.floor(h / 24);
  return `há ${d}d`;
}

function freshnessColor(iso?: string | null) {
  if (!iso) return "text-destructive";
  const hours = (Date.now() - new Date(iso).getTime()) / 3600000;
  if (hours < 24) return "text-emerald-600";
  if (hours < 24 * 7) return "text-amber-600";
  return "text-destructive";
}

export default function PrivilegiadosPage() {
  const qc = useQueryClient();
  const { values: filterValues, setFilter, clearFilters } = useFilterParams({ q: "", privilegiadas: "0", tipo: "todos" });
  const search = filterValues.q;
  const onlyPrivileged = filterValues.privilegiadas === "1";
  const setOnlyPrivileged = (value: boolean) => setFilter("privilegiadas", value ? "1" : "0");
  const typeFilter = filterValues.tipo;
  const setTypeFilter = (value: string) => setFilter("tipo", value);
  const [selectedRole, setSelectedRole] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [adminOpen, setAdminOpen] = useState(false);
  const [newAdmin, setNewAdmin] = useState({ entra_id: "", display_name: "", email: "", motivo: "", dono_responsavel: "" });
  const navigate = useNavigate();

  const { data: roles, isLoading, refetch: refetchRoles } = useQuery({
    queryKey: ["entra-roles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("entra_roles").select("*").order("is_privileged", { ascending: false }).order("nome");
      if (error) throw error;
      return data;
    },
  });

  const { data: allMembers, refetch: refetchMembers } = useQuery({
    queryKey: ["entra-role-members-all"],
    queryFn: async () => {
      const { data, error } = await supabase.from("entra_role_members").select("*");
      if (error) throw error;
      return data;
    },
  });

  const { data: roleMembers, isLoading: membersLoading } = useQuery({
    queryKey: ["entra-role-members", selectedRole?.id],
    enabled: !!selectedRole,
    queryFn: async () => {
      const { data, error } = await supabase.from("entra_role_members").select("*").eq("role_id", selectedRole.id).order("user_display_name");
      if (error) throw error;
      return data;
    },
  });

  const { data: lastSync } = useQuery({
    queryKey: ["entra-roles-last-sync"],
    queryFn: async () => {
      const { data } = await supabase.from("parametros").select("valor").eq("chave", "entra_roles_last_sync").maybeSingle();
      return data?.valor || null;
    },
  });

  const { data: knownAdmins, refetch: refetchAdmins } = useQuery({
    queryKey: ["contas-admin-conhecidas"],
    queryFn: async () => {
      const { data, error } = await supabase.from("contas_admin_conhecidas").select("*").order("display_name");
      if (error) throw error;
      return data;
    },
  });

  const knownSet = new Set((knownAdmins || []).map((a: any) => a.entra_id));

  // Quando o Hermes concluir a atualização, recarrega as listas sem recarregar a tela
  const { data: lastRolesRun } = useQuery({
    queryKey: ["agent-task-last", "sync-entra-roles"],
    queryFn: async () => {
      const { data } = await supabase.from("agent_tasks" as any).select("finished_at").eq("task", "sync-entra-roles").eq("status", "done").order("finished_at", { ascending: false }).limit(1);
      return ((data as any)?.[0]?.finished_at as string | undefined) ?? null;
    },
    refetchInterval: 30000,
  });
  const seenRun = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (lastRolesRun === undefined) return;
    if (seenRun.current !== undefined && lastRolesRun && lastRolesRun !== seenRun.current) {
      qc.invalidateQueries({ queryKey: ["entra-roles"] });
      qc.invalidateQueries({ queryKey: ["entra-role-members-all"] });
      qc.invalidateQueries({ queryKey: ["entra-roles-last-sync"] });
    }
    seenRun.current = lastRolesRun;
  }, [lastRolesRun, qc]);

  const handleAddAdmin = async () => {
    if (!newAdmin.entra_id || !newAdmin.motivo) {
      toast.error("Informe o ID do Entra e o motivo.");
      return;
    }
    const { error } = await supabase.from("contas_admin_conhecidas").insert(newAdmin);
    if (error) { toast.error(error.message); return; }
    toast.success("Conta administrativa cadastrada.");
    setNewAdmin({ entra_id: "", display_name: "", email: "", motivo: "", dono_responsavel: "" });
    refetchAdmins();
  };

  const handleDeleteAdmin = async (id: string) => {
    const { error } = await supabase.from("contas_admin_conhecidas").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Removido.");
    refetchAdmins();
  };

  const memberCountMap = new Map<string, number>();
  const typeCountMap = new Map<string, Map<string, number>>();
  (allMembers || []).forEach((m: any) => {
    memberCountMap.set(m.role_id, (memberCountMap.get(m.role_id) || 0) + 1);
    const inner = typeCountMap.get(m.role_id) || new Map<string, number>();
    inner.set(m.assignment_type || "permanente", (inner.get(m.assignment_type || "permanente") || 0) + 1);
    typeCountMap.set(m.role_id, inner);
  });

  const filtered = (roles || []).filter((r: any) => {
    if (onlyPrivileged && !r.is_privileged) return false;
    if (typeFilter !== "todos") {
      const t = typeCountMap.get(r.id);
      if (!t || !t.get(typeFilter)) return false;
    }
    return matchesSearch(search, r.nome, r.descricao);
  });

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const totalRoles = roles?.length || 0;
  const privilegedRoles = roles?.filter((r: any) => r.is_privileged).length || 0;
  const totalAssignments = allMembers?.length || 0;
  const uniqueUsers = new Set((allMembers || []).map((m: any) => m.user_entra_id)).size;
  const eligibleCount = (allMembers || []).filter((m: any) => m.assignment_type === "elegivel").length;
  const activePimCount = (allMembers || []).filter((m: any) => m.assignment_type === "ativo_pim").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Acessos Privilegiados"
        icon={Crown}
        description={<>Funções administrativas do Microsoft Entra ID, atribuições permanentes e PIM.<span className={`ml-2 font-medium ${freshnessColor(lastSync)}`}>• Atualizado automaticamente {relativeTime(lastSync)}</span></>}
        actions={<>
          <AutoUpdatedHint tasks="sync-entra-roles" />
          <Button variant="outline" onClick={() => setAdminOpen(true)}>
            <KeyRound className="h-4 w-4 mr-2" /> Contas administrativas
          </Button>
        </>}
      />

      <MetricStrip loading={isLoading} items={[
        { label: "Roles", value: totalRoles },
        { label: "Privilegiadas", value: privilegedRoles, tone: "warning" },
        { label: "Atribuições", value: totalAssignments },
        { label: "Elegíveis PIM", value: eligibleCount, tone: "primary" },
        { label: "Ativos PIM", value: activePimCount, tone: activePimCount ? "warning" : "default" },
      ]} />

      <FilterBar
        search={<SearchInput placeholder="Nome ou descrição…" value={search} onValueChange={(value) => { setFilter("q", value); setPage(1); }} />}
        filters={<><Select value={typeFilter} onValueChange={(value) => { setTypeFilter(value); setPage(1); }}><SelectTrigger className="w-[200px]"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todas as atribuições</SelectItem><SelectItem value="permanente">Permanentes</SelectItem><SelectItem value="elegivel">Elegíveis PIM</SelectItem><SelectItem value="ativo_pim">Ativos PIM</SelectItem></SelectContent></Select><div className="flex items-center gap-2"><Switch id="priv-filter" checked={onlyPrivileged} onCheckedChange={(value) => { setOnlyPrivileged(value); setPage(1); }} /><Label htmlFor="priv-filter" className="text-sm">Apenas privilegiadas</Label></div></>}
        activeFilters={[...(search ? [{ key: "q", label: `Busca: ${search}`, onRemove: () => setFilter("q", "") }] : []), ...(typeFilter !== "todos" ? [{ key: "tipo", label: { permanente: "Permanentes", elegivel: "Elegíveis PIM", ativo_pim: "Ativos PIM" }[typeFilter] ?? typeFilter, onRemove: () => setTypeFilter("todos") }] : []), ...(onlyPrivileged ? [{ key: "priv", label: "Apenas privilegiadas", onRemove: () => setOnlyPrivileged(false) }] : [])]}
        onClear={clearFilters} resultCount={filtered.length} resultLabel="função(ões)"
      />

      <div className="flex items-start gap-5">
      <Card className="min-w-0 flex-1">
        <CardContent className="p-0">
          <Table data-mhide="3 5">
            <TableHeader>
              <TableRow>
                <TableHead>Função</TableHead>
                <TableHead className={selectedRole ? "hidden" : "hidden md:table-cell"}>Descrição</TableHead>
                <TableHead>Privilegiado</TableHead>
                <TableHead>Atribuições</TableHead>
                <TableHead>Tipo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeletonRows cols={5} />
              ) : paginated.length === 0 ? (
                <TableRow><TableCell colSpan={5}>
                  <EmptyState message={totalRoles === 0 ? "As roles do Entra ID chegam automaticamente em alguns minutos." : "Nenhuma role encontrada com os filtros aplicados."} />
                </TableCell></TableRow>
              ) : paginated.map((role: any) => {
                const count = memberCountMap.get(role.id) || 0;
                const types = typeCountMap.get(role.id);
                return (
                  <TableRow key={role.id} className={`cursor-pointer hover:bg-muted/50 ${selectedRole?.id === role.id ? "bg-primary/5" : ""}`} onClick={() => setSelectedRole(selectedRole?.id === role.id ? null : role)}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {role.is_privileged ? <ShieldAlert className="h-4 w-4 text-amber-500" /> : <Shield className="h-4 w-4 text-muted-foreground" />}
                        {role.nome}
                      </div>
                    </TableCell>
                    <TableCell className={`${selectedRole ? "hidden" : "hidden md:table-cell"} text-muted-foreground text-sm max-w-md truncate`}>{role.descricao || "—"}</TableCell>
                    <TableCell>
                      {role.is_privileged ? <Badge className="bg-amber-100 text-amber-800 border-amber-300">Sim</Badge> : <Badge variant="outline">Não</Badge>}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Users className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className={count > 3 && role.is_privileged ? "text-destructive font-semibold" : ""}>{count}</span>
                        {types && types.get("elegivel") ? <Badge variant="outline" className="border-blue-300 text-blue-700 text-xs">{types.get("elegivel")} elegível</Badge> : null}
                        {types && types.get("ativo_pim") ? <Badge variant="outline" className="border-amber-300 text-amber-700 text-xs">{types.get("ativo_pim")} PIM</Badge> : null}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={role.is_built_in ? "secondary" : "outline"}>{role.is_built_in ? "Built-in" : "Custom"}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {selectedRole && (
        <DetailPanel onClose={() => setSelectedRole(null)}>
          <p className="flex items-center gap-2 pr-8 text-lg font-semibold">
            {selectedRole.is_privileged ? <ShieldAlert className="h-5 w-5 shrink-0 text-warning" /> : <Shield className="h-5 w-5 shrink-0" />}
            {selectedRole.nome}
          </p>
          {selectedRole.descricao && <p className="mt-1 text-sm text-muted-foreground">{selectedRole.descricao}</p>}
          <p className="mb-3 mt-6 text-sm font-semibold">Membros{membersLoading ? "" : ` (${roleMembers?.length || 0})`}</p>
          {membersLoading ? <LoadingSkeleton variant="list" rows={4} /> : !roleMembers || roleMembers.length === 0 ? (
            <EmptyState message="Nenhum membro atribuído a esta role." />
          ) : (
            <ul className="divide-y">
              {roleMembers.map((m: any) => {
                const typeLabel = m.assignment_type === "elegivel" ? "Elegível PIM" : m.assignment_type === "ativo_pim" ? "Ativo PIM" : "Permanente";
                const typeClass = m.assignment_type === "elegivel" ? "border-info/40 text-info" : m.assignment_type === "ativo_pim" ? "border-warning/40 text-warning" : "";
                return (
                  <li key={m.id} className="py-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{m.user_display_name || "—"}</p>
                        <p className="truncate text-xs text-muted-foreground">{m.user_email || "—"}</p>
                      </div>
                      <Badge variant="outline" className={`shrink-0 ${typeClass}`}>{typeLabel}</Badge>
                    </div>
                    <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>{m.end_at ? `até ${new Date(m.end_at).toLocaleDateString("pt-BR")}` : m.start_at ? `desde ${new Date(m.start_at).toLocaleDateString("pt-BR")}` : ""}</span>
                      {m.colaborador_id ? (
                        <Button variant="link" size="sm" className="h-auto p-0" onClick={() => navigate(`/colaboradores/${m.colaborador_id}`)}><LinkIcon className="mr-1 h-3.5 w-3.5" />Colaborador</Button>
                      ) : knownSet.has(m.user_entra_id) ? (
                        <Badge variant="outline">Conta administrativa</Badge>
                      ) : (
                        <Badge variant="outline" className="border-warning/40 text-warning">Não vinculado</Badge>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </DetailPanel>
      )}
      </div>

      {filtered.length > PAGE_SIZE && <TablePagination currentPage={page} totalItems={filtered.length} pageSize={PAGE_SIZE} onPageChange={setPage} />}

      {/* Known admin accounts dialog */}
      <Dialog open={adminOpen} onOpenChange={setAdminOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2"><KeyRound className="h-5 w-5" /> Contas administrativas conhecidas</DialogTitle>
            <p className="text-sm text-muted-foreground">Contas de serviço, breakglass e admins dedicados que não correspondem a um colaborador. Cadastrando aqui, elas deixam de gerar o alerta "Não vinculado".</p>
          </DialogHeader>

          <div className="border rounded-md p-3 space-y-3 bg-muted/30">
            <div className="grid grid-cols-2 gap-2">
              <Input placeholder="ID do Entra (objectId)" value={newAdmin.entra_id} onChange={(e) => setNewAdmin({ ...newAdmin, entra_id: e.target.value })} />
              <Input placeholder="Nome de exibição" value={newAdmin.display_name} onChange={(e) => setNewAdmin({ ...newAdmin, display_name: e.target.value })} />
              <Input placeholder="E-mail / UPN" value={newAdmin.email} onChange={(e) => setNewAdmin({ ...newAdmin, email: e.target.value })} />
              <Input placeholder="Dono / responsável" value={newAdmin.dono_responsavel} onChange={(e) => setNewAdmin({ ...newAdmin, dono_responsavel: e.target.value })} />
            </div>
            <Textarea placeholder="Motivo (ex: breakglass, conta de serviço Intune, etc.)" value={newAdmin.motivo} onChange={(e) => setNewAdmin({ ...newAdmin, motivo: e.target.value })} />
            <div className="flex justify-end">
              <Button size="sm" onClick={handleAddAdmin}><Plus className="h-4 w-4 mr-1" /> Cadastrar</Button>
            </div>
          </div>

          <Table data-mhide="2 4">
            <TableHeader>
              <TableRow>
                <TableHead>Nome</TableHead>
                <TableHead>E-mail</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Responsável</TableHead>
                <TableHead></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(knownAdmins || []).length === 0 ? (
                <TableRow><TableCell colSpan={5}><EmptyState message="Nenhuma conta administrativa cadastrada." /></TableCell></TableRow>
              ) : (knownAdmins || []).map((a: any) => (
                <TableRow key={a.id}>
                  <TableCell className="font-medium">{a.display_name || "—"}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{a.email || "—"}</TableCell>
                  <TableCell className="text-sm">{a.motivo}</TableCell>
                  <TableCell className="text-sm">{a.dono_responsavel || "—"}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" onClick={() => handleDeleteAdmin(a.id)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <DialogFooter>
            <Button variant="outline" onClick={() => setAdminOpen(false)}>Fechar</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
