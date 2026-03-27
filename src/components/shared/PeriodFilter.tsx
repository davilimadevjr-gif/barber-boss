import { useState, useMemo } from "react";
import { format, startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear, subDays, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, ChevronDown, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

import type { DateRange } from "@/types";

type QuickOption = {
  label: string;
  key: string;
  getRange: () => DateRange;
};

const TODAY = new Date(2026, 2, 25); // 25 Mar 2026

const quickOptions: QuickOption[] = [
  {
    label: "Hoje",
    key: "hoje",
    getRange: () => ({ from: startOfDay(TODAY), to: endOfDay(TODAY) }),
  },
  {
    label: "Ontem",
    key: "ontem",
    getRange: () => {
      const y = subDays(TODAY, 1);
      return { from: startOfDay(y), to: endOfDay(y) };
    },
  },
  {
    label: "Esta Semana",
    key: "semana",
    getRange: () => ({
      from: startOfWeek(TODAY, { weekStartsOn: 1 }),
      to: endOfWeek(TODAY, { weekStartsOn: 1 }),
    }),
  },
  {
    label: "Este Mês",
    key: "mes",
    getRange: () => ({
      from: startOfMonth(TODAY),
      to: endOfMonth(TODAY),
    }),
  },
  {
    label: "Este Ano",
    key: "ano",
    getRange: () => ({
      from: startOfYear(TODAY),
      to: endOfYear(TODAY),
    }),
  },
];

const months = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

interface PeriodFilterProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const PeriodFilter = ({ value, onChange }: PeriodFilterProps) => {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"rapido" | "intervalo" | "mes" | "ano">("rapido");
  const [tempFrom, setTempFrom] = useState<Date | undefined>(value.from);
  const [tempTo, setTempTo] = useState<Date | undefined>(value.to);
  const [selectedMonth, setSelectedMonth] = useState(TODAY.getMonth());
  const [selectedYear, setSelectedYear] = useState(TODAY.getFullYear());

  const activeQuick = useMemo(() => {
    return quickOptions.find((o) => {
      const r = o.getRange();
      return isSameDay(r.from, value.from) && isSameDay(r.to, value.to);
    });
  }, [value]);

  const displayLabel = useMemo(() => {
    if (activeQuick) return activeQuick.label;
    if (isSameDay(value.from, value.to)) {
      return format(value.from, "dd MMM yyyy", { locale: ptBR });
    }
    return `${format(value.from, "dd MMM yyyy", { locale: ptBR })} — ${format(value.to, "dd MMM yyyy", { locale: ptBR })}`;
  }, [value, activeQuick]);

  const handleQuick = (opt: QuickOption) => {
    onChange(opt.getRange());
    setOpen(false);
  };

  const handleApplyRange = () => {
    if (tempFrom && tempTo) {
      onChange({
        from: startOfDay(tempFrom < tempTo ? tempFrom : tempTo),
        to: endOfDay(tempFrom < tempTo ? tempTo : tempFrom),
      });
      setOpen(false);
    }
  };

  const handleApplyMonth = () => {
    const d = new Date(selectedYear, selectedMonth, 1);
    onChange({ from: startOfMonth(d), to: endOfMonth(d) });
    setOpen(false);
  };

  const handleApplyYear = () => {
    const d = new Date(selectedYear, 0, 1);
    onChange({ from: startOfYear(d), to: endOfYear(d) });
    setOpen(false);
  };

  const years = Array.from({ length: 5 }, (_, i) => TODAY.getFullYear() - 2 + i);

  const tabs = [
    { key: "rapido" as const, label: "Rápido" },
    { key: "intervalo" as const, label: "Intervalo" },
    { key: "mes" as const, label: "Mês" },
    { key: "ano" as const, label: "Ano" },
  ];

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "justify-start text-left font-medium gap-2 bg-secondary border-border hover:bg-secondary/80 text-foreground h-10 px-3",
            !activeQuick && "text-foreground"
          )}
        >
          <CalendarIcon size={16} className="text-primary shrink-0" />
          <span className="text-sm truncate max-w-[220px]">{displayLabel}</span>
          <ChevronDown size={14} className="text-muted-foreground ml-auto shrink-0" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 bg-card border-border" align="start" sideOffset={8}>
        {/* Tabs */}
        <div className="flex border-b border-border">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                "flex-1 px-3 py-2.5 text-xs font-medium transition-all min-h-0 min-w-0",
                tab === t.key
                  ? "text-primary border-b-2 border-primary"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-3">
          {/* Quick options */}
          {tab === "rapido" && (
            <div className="space-y-1 min-w-[180px]">
              {quickOptions.map((opt) => (
                <button
                  key={opt.key}
                  onClick={() => handleQuick(opt)}
                  className={cn(
                    "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all min-h-0",
                    activeQuick?.key === opt.key
                      ? "bg-primary text-primary-foreground font-medium"
                      : "hover:bg-secondary text-foreground"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* Date range */}
          {tab === "intervalo" && (
            <div className="space-y-3">
              <div className="flex gap-3 items-center">
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">De</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left h-9 text-sm bg-secondary border-border">
                        <CalendarIcon size={14} className="mr-2 text-muted-foreground" />
                        {tempFrom ? format(tempFrom, "dd/MM/yyyy") : "Selecionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                      <Calendar
                        mode="single"
                        selected={tempFrom}
                        onSelect={setTempFrom}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
                <div className="flex-1">
                  <label className="text-xs text-muted-foreground mb-1 block">Até</label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline" className="w-full justify-start text-left h-9 text-sm bg-secondary border-border">
                        <CalendarIcon size={14} className="mr-2 text-muted-foreground" />
                        {tempTo ? format(tempTo, "dd/MM/yyyy") : "Selecionar"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 bg-card border-border" align="start">
                      <Calendar
                        mode="single"
                        selected={tempTo}
                        onSelect={setTempTo}
                        initialFocus
                        className={cn("p-3 pointer-events-auto")}
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              </div>
              <Button
                onClick={handleApplyRange}
                disabled={!tempFrom || !tempTo}
                className="w-full gold-gradient text-primary-foreground font-medium hover:opacity-90"
              >
                Aplicar
              </Button>
            </div>
          )}

          {/* Month picker */}
          {tab === "mes" && (
            <div className="space-y-3 min-w-[260px]">
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Ano</label>
                <div className="flex gap-1.5 flex-wrap">
                  {years.map((y) => (
                    <button
                      key={y}
                      onClick={() => setSelectedYear(y)}
                      className={cn(
                        "px-3 py-1.5 rounded-md text-xs font-medium min-h-0 min-w-0 transition-all",
                        selectedYear === y
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {y}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1.5 block">Mês</label>
                <div className="grid grid-cols-3 gap-1.5">
                  {months.map((m, i) => (
                    <button
                      key={m}
                      onClick={() => setSelectedMonth(i)}
                      className={cn(
                        "px-2 py-2 rounded-md text-xs font-medium min-h-0 min-w-0 transition-all",
                        selectedMonth === i
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-muted-foreground hover:text-foreground"
                      )}
                    >
                      {m.slice(0, 3)}
                    </button>
                  ))}
                </div>
              </div>
              <Button
                onClick={handleApplyMonth}
                className="w-full gold-gradient text-primary-foreground font-medium hover:opacity-90"
              >
                Aplicar — {months[selectedMonth]} {selectedYear}
              </Button>
            </div>
          )}

          {/* Year picker */}
          {tab === "ano" && (
            <div className="space-y-3 min-w-[200px]">
              <div className="space-y-1">
                {years.map((y) => (
                  <button
                    key={y}
                    onClick={() => setSelectedYear(y)}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-lg text-sm transition-all min-h-0",
                      selectedYear === y
                        ? "bg-primary text-primary-foreground font-medium"
                        : "hover:bg-secondary text-foreground"
                    )}
                  >
                    {y}
                  </button>
                ))}
              </div>
              <Button
                onClick={handleApplyYear}
                className="w-full gold-gradient text-primary-foreground font-medium hover:opacity-90"
              >
                Aplicar — {selectedYear}
              </Button>
            </div>
          )}
        </div>

        {/* Current selection footer */}
        <div className="border-t border-border px-3 py-2 flex items-center gap-2">
          <Clock size={12} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground truncate">{displayLabel}</span>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default PeriodFilter;
