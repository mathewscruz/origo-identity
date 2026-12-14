import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { AlertCircle, Bot, Briefcase, CalendarClock, ChevronRight, FileCheck, FileSpreadsheet, Hand, Hourglass, ShieldCheck, type LucideIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import PageHeader from "@/components/PageHeader";
import QueryState from "@/components/QueryState";
import EmptyState from "@/components/EmptyState";
import { pendingGroups, type PendingCounts } from "@/lib/precisaDeVoce";

const ICONS: Record<string, LucideIcon> = {
  aprovacoes: ShieldCheck, tarefas_manuais: Hand, quarentena: FileSpreadsheet, contas_sem_dono: Bot, parados: Hourglass,
  falhas: AlertCircle, excecoes_pendentes: FileCheck, revisoes_atrasadas: CalendarClock, cargos_sem_perfil: Briefcase,
};

/** Tudo o que depende de uma pessoa, num lugar só; cada grupo abre a lista já filtrada. */
export default function PrecisaDeVocePage() {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["precisa_de_voce"],
    queryFn: async () => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data, error } = await (supabase as any).rpc("precisa_de_voce");
      if (error) throw error;
      return (data ?? {}) as PendingCounts;
    },
    refetchInterval: 30000,
  });
  const groups = pendingGroups(data);
  const total = groups.reduce((s, g) => s + g.value, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Precisa de você" description={isLoading ? "Tudo o que depende de uma pessoa para seguir." : total === 0 ? "Nada depende de você agora." : `${total.toLocaleString("pt-BR")} item(ns) dependem de uma pessoa para seguir.`} />
      <QueryState loading={isLoading} error={error} retry={refetch}>
        {groups.length === 0 ? (
          <div className="rounded-xl border bg-card py-12"><EmptyState message="Nenhuma pendência — tudo em dia." /></div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {groups.map((g) => {
              const Icon = ICONS[g.key] ?? AlertCircle;
              return (
                <Link key={g.key} to={g.to} className="flex items-center gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary/40">
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${g.tone === "destructive" ? "bg-destructive/10 text-destructive" : "bg-warning/10 text-warning"}`}><Icon className="h-5 w-5" /></span>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{g.label}</p>
                    <p className="text-xs text-muted-foreground">{g.hint}</p>
                  </div>
                  <span className="text-2xl font-semibold tabular-nums">{g.value.toLocaleString("pt-BR")}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </Link>
              );
            })}
          </div>
        )}
      </QueryState>
    </div>
  );
}
