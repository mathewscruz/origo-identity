import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface Props {
  value: string;
  onValueChange: (value: string) => void;
  placeholder: string;
  className?: string;
  inputClassName?: string;
}

export default function SearchInput({ value, onValueChange, placeholder, className, inputClassName }: Props) {
  return (
    <div className={cn("relative min-w-[200px] max-w-sm flex-1", className)}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input aria-label={placeholder} placeholder={placeholder} value={value} onChange={(event) => onValueChange(event.target.value)} className={cn("pl-9 pr-9", inputClassName)} />
      {value && (
        <Button type="button" variant="ghost" size="icon" aria-label="Limpar busca" onClick={() => onValueChange("")} className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 text-muted-foreground">
          <X className="h-3.5 w-3.5" />
        </Button>
      )}
    </div>
  );
}
