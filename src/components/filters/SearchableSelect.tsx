import { useMemo, useState } from "react";
import { Check, ChevronsUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { matchesSearch } from "@/lib/search";
import { cn } from "@/lib/utils";

export interface SearchableOption { value: string; label: string; description?: string }
interface Props {
  value: string;
  onValueChange: (value: string) => void;
  options: SearchableOption[];
  placeholder: string;
  searchPlaceholder?: string;
  className?: string;
  emptyMessage?: string;
}

export default function SearchableSelect({ value, onValueChange, options, placeholder, searchPlaceholder = "Buscar opção…", className, emptyMessage = "Nenhuma opção encontrada." }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const selected = options.find((option) => option.value === value);
  const visible = useMemo(() => options.filter((option) => matchesSearch(search, option.label, option.description)).slice(0, 100), [options, search]);
  return (
    <Popover open={open} onOpenChange={(next) => { setOpen(next); if (!next) setSearch(""); }}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" role="combobox" aria-label={selected?.label ?? placeholder} aria-expanded={open} className={cn("w-[220px] justify-between font-normal", className)}>
          <span className="truncate">{selected?.label ?? placeholder}</span><ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0" align="start">
        <Command filter={() => 1}>
          <CommandInput placeholder={searchPlaceholder} value={search} onValueChange={setSearch} />
          <CommandList>
            <CommandEmpty>{emptyMessage}</CommandEmpty>
            <CommandGroup>
              {visible.map((option) => (
                <CommandItem key={option.value} value={option.value} onSelect={() => { onValueChange(option.value); setOpen(false); }}>
                  <Check className={cn("mr-2 h-4 w-4", value === option.value ? "opacity-100" : "opacity-0")} />
                  <span className="min-w-0"><span className="block truncate">{option.label}</span>{option.description && <span className="block truncate text-xs text-muted-foreground">{option.description}</span>}</span>
                </CommandItem>
              ))}
            </CommandGroup>
            {options.filter((option) => matchesSearch(search, option.label, option.description)).length > 100 && <p className="border-t px-3 py-2 text-xs text-muted-foreground">Digite mais para refinar as opções.</p>}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
