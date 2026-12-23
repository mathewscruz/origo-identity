import type { ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface ActiveFilter { key: string; label: string; onRemove: () => void }
interface Props {
  search: ReactNode;
  filters?: ReactNode;
  advanced?: ReactNode;
  activeFilters?: ActiveFilter[];
  onClear?: () => void;
  resultCount?: number;
  resultLabel?: string;
}

export default function FilterBar({ search, filters, advanced, activeFilters = [], onClear, resultCount, resultLabel = "resultado(s)" }: Props) {
  const count = activeFilters.length;
  const mobileControls = <>{filters}{advanced}</>;
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-2">
        {search}
        <div className="hidden flex-wrap items-center gap-2 md:flex">{filters}</div>
        {advanced && <Popover><PopoverTrigger asChild><Button variant="outline" className="hidden md:inline-flex"><SlidersHorizontal className="mr-2 h-4 w-4" />Mais filtros</Button></PopoverTrigger><PopoverContent align="start" className="w-80"><div className="flex flex-col gap-3 [&_button[role=combobox]]:w-full">{advanced}</div></PopoverContent></Popover>}
        <Sheet>
          <SheetTrigger asChild><Button variant="outline" className="md:hidden"><SlidersHorizontal className="mr-2 h-4 w-4" />Filtros{count ? ` (${count})` : ""}</Button></SheetTrigger>
          <SheetContent>
            <SheetHeader><SheetTitle>Filtros</SheetTitle><SheetDescription>Refine os resultados desta tela.</SheetDescription></SheetHeader>
            <div className="mt-6 flex flex-col gap-3 [&_button[role=combobox]]:w-full [&_[data-slot=select-trigger]]:w-full">{mobileControls}</div>
          </SheetContent>
        </Sheet>
        {count > 0 && onClear && <Button variant="ghost" size="sm" onClick={onClear} className="hidden md:inline-flex">Limpar tudo</Button>}
        {resultCount !== undefined && <span className="ml-auto text-xs text-muted-foreground">{resultCount.toLocaleString("pt-BR")} {resultLabel}</span>}
      </div>
      {count > 0 && <div className="flex flex-wrap items-center gap-1.5">{activeFilters.map((filter) => <Badge key={filter.key} variant="secondary" className="gap-1 font-normal">{filter.label}<button type="button" aria-label={`Remover filtro ${filter.label}`} onClick={filter.onRemove} className="rounded-full p-0.5 hover:bg-background/60"><X className="h-3 w-3" /></button></Badge>)}{onClear && <Button variant="ghost" size="sm" onClick={onClear} className="h-6 px-2 text-xs md:hidden">Limpar tudo</Button>}</div>}
    </div>
  );
}
