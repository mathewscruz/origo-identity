import { useState, useMemo } from "react";
import { useIsSuperAdmin } from "@/hooks/useRole";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Pencil, Trash2, Search, Users, Shield } from "lucide-react";
import ConfirmImpactDialog from "@/components/ConfirmImpactDialog";
import { useSearchParams } from "react-router-dom";
import { useCargos, useAreas, usePerfisAcesso } from "@/hooks/useOrigoData";
import { Skeleton } from "@/components/ui/skeleton";
import TablePagination, { usePagination } from "@/components/TablePagination";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { reprovisionCargoCollaborators } from "@/lib/entraQueueHelper";
import { logAuditoria } from "@/lib/auditLogger";
import EmptyState from "@/components/EmptyState";
import { formatAreaName } from "@/lib/formatters";

export default function CargosPage() {
  const canEdit = useIsSuperAdmin();
  const { data: cargos, isLoading } = useCargos();
  const { data: areas } = useAreas();
  const { data: perfisAcesso } = usePerfisAcesso();
  const [page, setPage] = useState(1);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ nome: "", area_id: "", ativo: true });
  const [selectedPerfis, setSelectedPerfis] = useState<string[]>([]);
  const [cargoPerfisCurrent, setCargoPerfisCurrent] = useState<string[]>([]);
  const [busca, setBusca] = useState("");
  const qc = useQueryClient();
  const { toast } = useToast();

  const [urlParams, setUrlParams] = useSearchParams();
  const semPerfil = urlParams.get("filtro") === "sem_perfil";
  const toggleSemPerfil = () => { setPage(1); setUrlParams((prev) => { const n = new URLSearchParams(prev); if (semPerfil) n.delete("filtro"); else n.set("filtro", "sem_perfil"); return n; }, { replace: true }); };

  // Load cargo_perfis counts for display via cached query (no flicker on background refetches)
  const { data: cargoPerfisRows } = useQuery({
    queryKey: ["cargo_perfis_counts"],
    queryFn: async () => {
      const { data } = await (supabase as any).from("cargo_perfis").select("cargo_id");
      return (data ?? []) as { cargo_id: string }[];
    },
    staleTime: 60_000,
  });
  const cargoPerfisMap = useMemo(() => {
    const map: Record<string, number> = {};
    (cargoPerfisRows ?? []).forEach((r) => { map[r.cargo_id] = (map[r.cargo_id] || 0) + 1; });
    return map;
  }, [cargoPerfisRows]);

  const { data: pessoasRows } = useQuery({
    queryKey: ["cargo_pessoas_ativas"],
    queryFn: async () => {
      const { data, error } = await (supabase as any).rpc("cargo_pessoas_ativas");
      if (error) throw error;
      return (data ?? []) as { cargo_id: string; pessoas: number }[];
    },
    staleTime: 60_000,
  });
  const pessoasMap = useMemo(() => Object.fromEntries((pessoasRows ?? []).map((r) => [r.cargo_id, r.pessoas])) as Record<string, number>, [pessoasRows]);
  const semPerfilTotal = ((cargos ?? []) as any[]).filter((c: any) => cargoPerfisRows && !cargoPerfisMap[c.id]).length;
  const list = ((cargos ?? []) as any[]).filter((c: any) => (!busca || c.nome.toLowerCase().includes(busca.toLowerCase())) && (!semPerfil || (cargoPerfisRows && !cargoPerfisMap[c.id])))
    .sort((a: any, b: any) => semPerfil ? (pessoasMap[b.id] ?? 0) - (pessoasMap[a.id] ?? 0) || a.nome.localeCompare(b.nome) : 0);
  const { paginatedItems, safePage } = usePagination(list, page, 25);

  const openNew = () => {
    setEditing(null);
    setForm({ nome: "", area_id: "", ativo: true });
    setSelectedPerfis([]);
    setCargoPerfisCurrent([]);
    setDialogOpen(true);
  };

  const openEdit = async (c: any) => {
    setEditing(c);
    setForm({ nome: c.nome, area_id: c.area_id || "", ativo: c.ativo });
    // Load existing cargo_perfis for this cargo
    const { data } = await (supabase as any).from("cargo_perfis").select("perfil_id").eq("cargo_id", c.id);
    const ids = (data || []).map((r: any) => r.perfil_id);
    setSelectedPerfis(ids);
    setCargoPerfisCurrent(ids);
    setDialogOpen(true);
  };

  const togglePerfil = (perfilId: string) => {
    setSelectedPerfis((prev) =>
      prev.includes(perfilId) ? prev.filter((id) => id !== perfilId) : [...prev, perfilId]
    );
  };

  const handleSave = async () => {
    if (!form.nome.trim()) { toast({ title: "Nome obrigatório", variant: "destructive" }); return; }
    const payload = { nome: form.nome.trim(), area_id: form.area_id || null, ativo: form.ativo };
    let cargoId = editing?.id;

    if (editing) {
      const { error } = await supabase.from("cargos").update(payload).eq("id", editing.id);
      if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    } else {
      const { data, error } = await supabase.from("cargos").insert(payload).select("id").single();
      if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
      cargoId = data.id;
    }

    // Sync cargo_perfis: delete removed, insert new
    const toRemove = cargoPerfisCurrent.filter((id) => !selectedPerfis.includes(id));
    const toAdd = selectedPerfis.filter((id) => !cargoPerfisCurrent.includes(id));

    if (toRemove.length > 0) {
      await (supabase as any).from("cargo_perfis").delete().eq("cargo_id", cargoId).in("perfil_id", toRemove);
    }
    if (toAdd.length > 0) {
      await (supabase as any).from("cargo_perfis").insert(toAdd.map((perfil_id) => ({ cargo_id: cargoId, perfil_id })));
    }

    await logAuditoria({ acao: editing ? "editar_cargo" : "criar_cargo", entidade: "cargos", entidade_id: cargoId, resumo: `${editing ? "Editado" : "Criado"}: ${form.nome}` });
    toast({ title: editing ? "Cargo atualizado" : "Cargo criado" });

    // Reprovision collaborators when cargo_perfis changed
    if (toRemove.length > 0 || toAdd.length > 0) {
      try {
        const result = await reprovisionCargoCollaborators(cargoId, toAdd, toRemove);
        if (result.queued > 0) {
          toast({ title: `${result.queued} ação(ões) de provisionamento gerada(s)` });
        }
        if (result.materialized > 0) {
          toast({ title: `${result.materialized} atribuição(ões) de perfil criada(s)` });
        }
        if (result.revoked > 0) {
          toast({ title: `${result.revoked} atribuição(ões) de perfil revogada(s)` });
        }
      } catch (err) {
        console.error("Reprovision error:", err);
      }
    }

    qc.invalidateQueries({ queryKey: ["cargos"] });
    qc.invalidateQueries({ queryKey: ["cargo_perfis_counts"] });
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    const { error } = await supabase.from("cargos").delete().eq("id", deleteId);
    if (error) { toast({ title: "Erro", description: error.message, variant: "destructive" }); return; }
    await logAuditoria({ acao: "excluir_cargo", entidade: "cargos", entidade_id: deleteId });
    toast({ title: "Cargo excluído" });
    qc.invalidateQueries({ queryKey: ["cargos"] });
    setDeleteId(null);
  };

  const activePerfis = ((perfisAcesso ?? []) as any[]).filter((p) => p.ativo);

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Cargos</CardTitle>
        {canEdit && <Button size="sm" onClick={openNew}><Plus className="mr-1 h-4 w-4" />Novo Cargo</Button>}
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[220px] max-w-sm flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input placeholder="Buscar cargos..." className="pl-9" value={busca} onChange={(e) => { setBusca(e.target.value); setPage(1); }} />
          </div>
          <Button variant={semPerfil ? "default" : "outline"} size="sm" onClick={toggleSemPerfil}>Sem perfil de acesso{semPerfilTotal > 0 ? ` (${semPerfilTotal})` : ""}</Button>
        </div>
        {isLoading ? (
          <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 w-full" />)}</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table data-thide="2" className="w-full text-sm">
                <thead><tr className="border-b text-left text-muted-foreground text-xs uppercase tracking-wider">
                  <th className="p-3 font-medium">Nome</th>
                  <th className="p-3 font-medium hidden md:table-cell">Área</th>
                  <th className="p-3 font-medium hidden sm:table-cell">Pessoas ativas</th>
                  <th className="p-3 font-medium hidden sm:table-cell">Perfis</th>
                  <th className="p-3 font-medium">Status</th>
                  <th className="p-3 font-medium w-20">Ações</th>
                </tr></thead>
                <tbody>
                  {paginatedItems.map((cargo: any) => (
                    <tr key={cargo.id} className="border-b last:border-0 hover:bg-muted/50">
                      <td className="py-3 font-medium">{cargo.nome}</td>
                      <td className="py-3 text-muted-foreground hidden md:table-cell">{formatAreaName(cargo.areas?.nome)}</td>
                      <td className="py-3 hidden tabular-nums sm:table-cell">{pessoasMap[cargo.id] ?? 0}</td>
                      <td className="py-3 hidden sm:table-cell">
                        <Badge variant="outline" className={!cargoPerfisMap[cargo.id] && (pessoasMap[cargo.id] ?? 0) > 0 ? "border-warning/40 bg-warning/10 text-warning" : ""}>{cargoPerfisMap[cargo.id] || 0} perfis</Badge>
                      </td>
                      <td className="py-3"><Badge variant={cargo.ativo ? "default" : "secondary"}>{cargo.ativo ? "Ativo" : "Inativo"}</Badge></td>
                      <td className="py-3"><div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cargo)}><Pencil className="h-3 w-3" /></Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => setDeleteId(cargo.id)}><Trash2 className="h-3 w-3" /></Button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <TablePagination totalItems={list.length} pageSize={25} currentPage={safePage} onPageChange={setPage} />
          </>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle>{editing ? "Editar Cargo" : "Novo Cargo"}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2"><Label>Nome</Label><Input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
            <div className="space-y-2"><Label>Área</Label>
              <Select value={form.area_id} onValueChange={(v) => setForm({ ...form, area_id: v })}>
                <SelectTrigger><SelectValue placeholder="Selecionar área (opcional)" /></SelectTrigger>
                <SelectContent>{(areas as any[] ?? []).map((a: any) => <SelectItem key={a.id} value={a.id}>{a.nome}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Perfis de Acesso</Label>
              <div className="border rounded-md max-h-48 overflow-y-auto p-2 space-y-1">
                 {activePerfis.length === 0 ? (
                  <EmptyState message="Nenhum perfil de acesso disponível." size="sm" />
                ) : [...activePerfis].sort((a: any, b: any) => (selectedPerfis.includes(a.id) ? 0 : 1) - (selectedPerfis.includes(b.id) ? 0 : 1)).map((p: any) => {
                  const apps = (p.perfil_aplicacoes || []).map((pa: any) => pa.aplicacoes?.nome).filter(Boolean);
                  return (
                    <label key={p.id} className="flex items-center gap-2 p-1.5 rounded hover:bg-muted/50 cursor-pointer">
                      <Checkbox
                        checked={selectedPerfis.includes(p.id)}
                        onCheckedChange={() => togglePerfil(p.id)}
                      />
                      <span className="text-sm flex-1">{p.nome}</span>
                      {apps.length > 0 && (
                        <span className="text-xs text-muted-foreground">{apps.join(", ")}</span>
                      )}
                    </label>
                  );
                })}
              </div>
              {selectedPerfis.length > 0 && (
                <p className="text-xs text-muted-foreground">{selectedPerfis.length} perfil(is) selecionado(s)</p>
              )}
            </div>
            <div className="flex items-center gap-2"><Switch checked={form.ativo} onCheckedChange={(v) => setForm({ ...form, ativo: v })} /><Label>Ativo</Label></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancelar</Button><Button onClick={handleSave}>Salvar</Button></DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmImpactDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}
        title={`Excluir o cargo ${((cargos ?? []) as any[]).find((c: any) => c.id === deleteId)?.nome ?? ""}?`}
        description="Esta ação não pode ser desfeita."
        impacts={[
          { icon: Users, title: `${pessoasMap[deleteId ?? ""] ?? 0} pessoa(s) ativa(s) neste cargo`, detail: "Ficam sem cargo até serem movidas para outro." },
          { icon: Shield, title: `${cargoPerfisMap[deleteId ?? ""] || 0} perfil(is) de acesso ligado(s)`, detail: "A ligação é removida; os perfis continuam existindo." },
        ]}
        confirmLabel="Excluir cargo" confirmIcon={Trash2} onConfirm={handleDelete} />
    </Card>
  );
}
