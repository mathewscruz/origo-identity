import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

export interface MetricItem {
  label: string;
  value: number | string;
  tone?: "primary" | "default" | "danger" | "warning";
  active?: boolean;
  onClick?: () => void;
}

const TONE: Record<string, string> = {
  primary: "text-primary",
  default: "text-foreground",
  danger: "text-destructive",
  warning: "text-warning",
};

/** Faixa compacta de números com divisórias; cada item pode filtrar a lista. */
export default function MetricStrip({ items, right, loading }: { items: MetricItem[]; right?: React.ReactNode; loading?: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card px-4 py-4 sm:px-6">
      <div className="grid w-full grid-cols-2 gap-x-2 gap-y-4 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-0 sm:divide-x sm:divide-border">
        {items.map((m) => (
          <button
            key={m.label}
            type="button"
            onClick={m.onClick}
            disabled={!m.onClick}
            className={cn(
              "flex min-w-0 flex-col items-center text-center sm:px-6 sm:first:pl-0 transition-opacity disabled:cursor-default",
              m.onClick && "hover:opacity-80",
            )}
          >
            {loading ? <Skeleton className="my-1 h-7 w-12" /> : <span className={cn("text-2xl font-semibold tabular-nums leading-tight", TONE[m.tone ?? "default"])}>
              {typeof m.value === "number" ? m.value.toLocaleString("pt-BR") : m.value}
            </span>}
            <span className={cn("text-sm text-muted-foreground", m.active && "font-medium text-primary underline underline-offset-4")}>{m.label}</span>
          </button>
        ))}
      </div>
      {right}
    </div>
  );
}
