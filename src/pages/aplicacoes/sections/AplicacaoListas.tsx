import { useNavigate } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TabsContent } from "@/components/ui/tabs";
import EmptyState from "@/components/EmptyState";

interface Props {
  colabList: any[]; extraIamUsers: Map<string, any>; iamColabMap: Map<string, any>; totalUsers: number;
  perfis: any[]; grupos: any[]; extraIamGroups: Map<string, any>; totalGroups: number;
}

/** Abas somente leitura do detalhe da aplicação: usuários, perfis e grupos. */
export default function AplicacaoListas({ colabList, extraIamUsers, iamColabMap, totalUsers, perfis, grupos, extraIamGroups, totalGroups }: Props) {
  const navigate = useNavigate();
  return (
    <>
        <TabsContent value="usuarios">
          <Card><CardContent className="p-0">
            {totalUsers === 0 ? (
              <EmptyState message="Nenhum usuário atribuído a esta aplicação" size="lg" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Nome</th><th className="p-4 font-medium hidden sm:table-cell">E-mail</th><th className="p-4 font-medium hidden md:table-cell">Cargo</th><th className="p-4 font-medium">Origem</th><th className="p-4 font-medium hidden sm:table-cell">Status</th>
                  </tr></thead>
                  <tbody>
                    {colabList.map((c: any, i: number) => (
                      <tr key={`perfil-${i}`} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => navigate(`/colaboradores/${c.colaboradores.id}`)}>
                        <td className="p-4 font-medium text-primary">{c.colaboradores.nome}</td>
                        <td className="p-4 text-muted-foreground hidden sm:table-cell">{c.colaboradores.email || "—"}</td>
                        <td className="p-4 text-muted-foreground hidden md:table-cell">{c.colaboradores.cargos?.nome || "—"}</td>
                        <td className="p-4"><Badge variant="outline">{(c as any).perfis_acesso?.nome || "Perfil"}</Badge></td>
                        <td className="p-4 hidden sm:table-cell"><Badge variant={c.colaboradores.status === "ativo" ? "outline" : "destructive"} className={c.colaboradores.status === "ativo" ? "bg-success/15 text-success border-success/30" : ""}>{({ ativo: "Ativo", inativo: "Inativo", ferias: "Férias", afastado: "Afastado", desligado: "Desligado" } as Record<string, string>)[c.colaboradores.status] || c.colaboradores.status}</Badge></td>
                      </tr>
                    ))}
                    {[...extraIamUsers.values()].map((item: any) => {
                      const colab = iamColabMap.get(item.colaborador_id);
                      if (!colab) return null;
                      return (
                        <tr key={`iam-${item.colaborador_id}`} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => navigate(`/colaboradores/${colab.id}`)}>
                          <td className="p-4 font-medium text-primary">{colab.nome}</td>
                          <td className="p-4 text-muted-foreground hidden sm:table-cell">{colab.email || "—"}</td>
                          <td className="p-4 text-muted-foreground hidden md:table-cell">{colab.cargos?.nome || "—"}</td>
                          <td className="p-4"><Badge variant="secondary">Individual</Badge></td>
                          <td className="p-4 hidden sm:table-cell"><Badge variant={colab.status === "ativo" ? "outline" : "destructive"} className={colab.status === "ativo" ? "bg-success/15 text-success border-success/30" : ""}>{({ ativo: "Ativo", inativo: "Inativo", ferias: "Férias", afastado: "Afastado", desligado: "Desligado" } as Record<string, string>)[colab.status] || colab.status}</Badge></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="perfis">
          <Card><CardContent className="p-0">
            {perfis.length === 0 ? (
              <EmptyState message="Nenhum perfil vinculado a esta aplicação" size="lg" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Nome do Perfil</th><th className="p-4 font-medium">Tipo</th><th className="p-4 font-medium">Status</th>
                  </tr></thead>
                  <tbody>
                    {perfis.map((p: any) => (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-muted/50 cursor-pointer" onClick={() => navigate(`/perfis-acesso/${p.id}`)}>
                        <td className="p-4 font-medium text-primary">{p.nome}</td>
                        <td className="p-4"><Badge variant="outline">{p.tipo.charAt(0).toUpperCase() + p.tipo.slice(1)}</Badge></td>
                        <td className="p-4">{p.ativo ? <Badge variant="outline" className="bg-success/15 text-success border-success/30">Ativo</Badge> : <Badge variant="outline" className="bg-muted text-muted-foreground">Inativo</Badge>}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent></Card>
        </TabsContent>

        <TabsContent value="grupos">
          <Card><CardContent className="p-0">
            {totalGroups === 0 ? (
              <EmptyState message="Nenhum grupo vinculado a esta aplicação" size="lg" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead><tr className="border-b text-left text-muted-foreground">
                    <th className="p-4 font-medium">Grupo</th><th className="p-4 font-medium hidden sm:table-cell">Entra ID</th><th className="p-4 font-medium">Origem</th>
                  </tr></thead>
                  <tbody>
                    {grupos.map((g: any, i: number) => (
                      <tr key={i} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-4 font-medium">{g.entra_grupos.nome}</td>
                        <td className="p-4 text-muted-foreground hidden sm:table-cell"><code className="text-xs bg-muted px-1 rounded">{g.entra_grupos.entra_id}</code></td>
                        <td className="p-4"><Badge variant="outline">{(g as any).perfis_acesso?.nome || "Perfil"}</Badge></td>
                      </tr>
                    ))}
                    {[...extraIamGroups.values()].map((item: any) => (
                      <tr key={`iam-grp-${item.payload_json.groupId}`} className="border-b last:border-0 hover:bg-muted/50">
                        <td className="p-4 font-medium">{item.payload_json.groupName || item.payload_json.groupId}</td>
                        <td className="p-4 text-muted-foreground hidden sm:table-cell"><code className="text-xs bg-muted px-1 rounded">{item.payload_json.groupId}</code></td>
                        <td className="p-4"><Badge variant="secondary">Individual</Badge></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent></Card>
        </TabsContent>
    </>
  );
}
