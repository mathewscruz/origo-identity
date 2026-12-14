/** Grupos da central "Precisa de você": só aparecem os que têm algo a fazer, na ordem de urgência. */
export type PendingCounts = Partial<Record<
  "aprovacoes" | "tarefas_manuais" | "quarentena" | "contas_sem_dono" | "parados" | "falhas" | "excecoes_pendentes" | "revisoes_atrasadas" | "cargos_sem_perfil",
  number
>>;

export interface PendingGroup { key: keyof PendingCounts; label: string; hint: string; to: string; tone: "warning" | "destructive"; value: number }

const GROUPS: Omit<PendingGroup, "value">[] = [
  { key: "aprovacoes", label: "Aprovações da fila", hint: "Itens esperando alguém aprovar ou recusar", to: "/fila-provisionamento?tab=aprovacao", tone: "warning" },
  { key: "falhas", label: "Falhas na fila", hint: "O Hermes tentou e não conseguiu", to: "/fila-provisionamento?tab=fila&status=failed", tone: "destructive" },
  { key: "parados", label: "Itens parados", hint: "Aguardando há mais de 3 dias sem tentativa", to: "/fila-provisionamento?tab=fila&status=pending", tone: "destructive" },
  { key: "tarefas_manuais", label: "Tarefas manuais de sistemas", hint: "Acessos que uma pessoa precisa dar ou tirar", to: "/fila-provisionamento?tab=fila&status=pending&action=manual_access_task", tone: "warning" },
  { key: "quarentena", label: "Base do RH", hint: "Casos que o Hermes não soube decidir", to: "/colaboradores/quarentena", tone: "warning" },
  { key: "excecoes_pendentes", label: "Exceções pendentes", hint: "Pedidos de exceção esperando decisão", to: "/excecoes?aba=pendentes", tone: "warning" },
  { key: "revisoes_atrasadas", label: "Revisões atrasadas", hint: "Campanhas com prazo vencido", to: "/revisoes?status=atrasadas", tone: "destructive" },
  { key: "contas_sem_dono", label: "Contas de serviço sem dono", hint: "Sem responsável para revalidar", to: "/contas-servico?filtro=sem_dono", tone: "destructive" },
  { key: "cargos_sem_perfil", label: "Cargos em uso sem perfil de acesso", hint: "Quem entra nesses cargos não recebe acesso automático", to: "/configuracoes/cargos?filtro=sem_perfil", tone: "warning" },
];

export function pendingGroups(counts: PendingCounts | null | undefined): PendingGroup[] {
  return GROUPS.map((g) => ({ ...g, value: Number(counts?.[g.key]) || 0 })).filter((g) => g.value > 0);
}

export function pendingTotal(counts: PendingCounts | null | undefined): number {
  return pendingGroups(counts).reduce((s, g) => s + g.value, 0);
}
