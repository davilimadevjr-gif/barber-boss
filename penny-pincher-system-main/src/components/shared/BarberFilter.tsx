import { useState } from "react";
import { Users, ChevronDown, Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface BarberFilterProps {
  barbers: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
}

const BarberFilter = ({ barbers, selected, onChange }: BarberFilterProps) => {
  const [open, setOpen] = useState(false);

  const allSelected = selected.length === 0 || selected.length === barbers.length;

  const toggleBarber = (name: string) => {
    if (selected.includes(name)) {
      const next = selected.filter((b) => b !== name);
      onChange(next.length === 0 ? [] : next);
    } else {
      const next = [...selected, name];
      onChange(next.length === barbers.length ? [] : next);
    }
  };

  const selectAll = () => {
    onChange([]);
    setOpen(false);
  };

  const displayLabel = allSelected
    ? "Todos os barbeiros"
    : selected.length === 1
    ? selected[0]
    : `${selected.length} barbeiros`;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="justify-start text-left font-medium gap-2 bg-secondary border-border hover:bg-secondary/80 text-foreground h-10 px-3"
        >
          <Users size={16} className="text-primary shrink-0" />
          <span className="text-sm truncate max-w-[180px]">{displayLabel}</span>
          <ChevronDown size={14} className="text-muted-foreground ml-auto shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[200px] p-2 bg-card border-border" align="start" sideOffset={8}>
        <button
          onClick={selectAll}
          className={cn(
            "w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all",
            allSelected
              ? "bg-primary text-primary-foreground font-medium"
              : "hover:bg-secondary text-foreground"
          )}
        >
          <Users size={14} />
          Todos
          {allSelected && <Check size={14} className="ml-auto" />}
        </button>
        <div className="my-1 border-t border-border" />
        {barbers.map((barber) => {
          const isSelected = selected.includes(barber);
          return (
            <button
              key={barber}
              onClick={() => toggleBarber(barber)}
              className={cn(
                "w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-all",
                isSelected
                  ? "bg-primary/10 text-primary font-medium"
                  : "hover:bg-secondary text-foreground"
              )}
            >
              <div className={cn(
                "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                isSelected ? "bg-primary border-primary" : "border-border"
              )}>
                {isSelected && <Check size={10} className="text-primary-foreground" />}
              </div>
              {barber}
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
};

export default BarberFilter;
