import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

export type ConectorForm = Record<string, string>;
interface Props { open: boolean; onOpenChange: (o: boolean) => void; form: ConectorForm; setForm: (f: any) => void; onSave: () => void; saving: boolean }

/** Formulário protegido do conector (tipo, autenticação e endpoints) de uma aplicação. */
export default function ConectorDialog({ open, onOpenChange, form, setForm, onSave, saving }: Props) {
  return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Configurar Conector</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Tipo de Conector</Label>
              <Select value={form.connector_type} onValueChange={v => setForm({ ...form, connector_type: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="manual">Manual (sem integração)</SelectItem>
                  <SelectItem value="entra">Microsoft Entra ID</SelectItem>
                  <SelectItem value="rest_api">REST API</SelectItem>
                  <SelectItem value="scim">SCIM</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(form.connector_type === "rest_api" || form.connector_type === "scim") && (
              <>
                <div className="space-y-2">
                  <Label>Base URL *</Label>
                  <Input placeholder="https://api.exemplo.com/v1" value={form.base_url} onChange={e => setForm({ ...form, base_url: e.target.value })} />
                </div>

                <div className="space-y-2">
                  <Label>Tipo de Autenticação</Label>
                  <Select value={form.auth_type} onValueChange={v => setForm({ ...form, auth_type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bearer">Bearer Token</SelectItem>
                      <SelectItem value="basic">Basic Auth</SelectItem>
                      <SelectItem value="api_key">API Key (Header)</SelectItem>
                      <SelectItem value="app_token">App-Token (GLPI)</SelectItem>
                      <SelectItem value="oauth2_client_credentials">OAuth 2.0 (Client Credentials)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {form.auth_type === "bearer" && (
                  <div className="space-y-2"><Label>Token</Label><Input type="password" value={form.api_token} onChange={e => setForm({ ...form, api_token: e.target.value })} /></div>
                )}
                {form.auth_type === "basic" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2"><Label>Usuário</Label><Input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Senha</Label><Input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} /></div>
                  </div>
                )}
                {form.auth_type === "api_key" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2"><Label>Header</Label><Input placeholder="X-API-Key" value={form.api_key_header} onChange={e => setForm({ ...form, api_key_header: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Valor</Label><Input type="password" value={form.api_key_value} onChange={e => setForm({ ...form, api_key_value: e.target.value })} /></div>
                  </div>
                )}
                {form.auth_type === "app_token" && (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-2"><Label>App-Token</Label><Input type="password" value={form.app_token} onChange={e => setForm({ ...form, app_token: e.target.value })} /></div>
                    <div className="space-y-2"><Label>Session-Token</Label><Input type="password" value={form.session_token} onChange={e => setForm({ ...form, session_token: e.target.value })} /></div>
                  </div>
                )}
                {form.auth_type === "oauth2_client_credentials" && (
                  <div className="space-y-3">
                    <div className="space-y-2"><Label>Token URL *</Label><Input placeholder="https://login.microsoftonline.com/{tenant}/oauth2/v2.0/token" value={form.token_url} onChange={e => setForm({ ...form, token_url: e.target.value })} /></div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="space-y-2"><Label>Client ID *</Label><Input value={form.oauth_client_id} onChange={e => setForm({ ...form, oauth_client_id: e.target.value })} /></div>
                      <div className="space-y-2"><Label>Client Secret *</Label><Input type="password" value={form.oauth_client_secret} onChange={e => setForm({ ...form, oauth_client_secret: e.target.value })} /></div>
                    </div>
                    <div className="space-y-2"><Label>Scope (opcional)</Label><Input placeholder="https://api.exemplo.com/.default" value={form.oauth_scope} onChange={e => setForm({ ...form, oauth_scope: e.target.value })} /></div>
                  </div>
                )}

                <div className="border-t pt-4 space-y-3">
                  <p className="text-sm font-medium text-muted-foreground">Endpoints (opcional — valores padrão são usados se vazio)</p>
                  <div className="space-y-2"><Label className="text-xs">Listar Perfis</Label><Input placeholder="/profiles" value={form.profiles_endpoint} onChange={e => setForm({ ...form, profiles_endpoint: e.target.value })} /></div>
                  <div className="space-y-2"><Label className="text-xs">Criar Usuário</Label><Input placeholder="/users" value={form.create_user_endpoint} onChange={e => setForm({ ...form, create_user_endpoint: e.target.value })} /></div>
                  <div className="space-y-2"><Label className="text-xs">Atualizar Usuário</Label><Input placeholder="/users/{id}" value={form.update_user_endpoint} onChange={e => setForm({ ...form, update_user_endpoint: e.target.value })} /></div>
                  <div className="space-y-2"><Label className="text-xs">Desativar Usuário</Label><Input placeholder="/users/{id}" value={form.disable_user_endpoint} onChange={e => setForm({ ...form, disable_user_endpoint: e.target.value })} /></div>
                  <div className="space-y-2"><Label className="text-xs">Deletar Usuário</Label><Input placeholder="/users/{id}" value={form.delete_user_endpoint} onChange={e => setForm({ ...form, delete_user_endpoint: e.target.value })} /></div>
                </div>
              </>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>Cancelar</Button>
            <Button onClick={onSave} disabled={saving}>{saving ? "Salvando..." : "Salvar"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
  );
}
