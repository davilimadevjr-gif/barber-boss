import { useState, useEffect, useCallback } from "react";
import { Clock, RotateCcw, CalendarOff } from "lucide-react";
import { toast } from "sonner";
import type { Barber, BarberSchedule } from "@/types";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import SchedulePresets, { getPresetDays, detectPreset } from "./schedule/SchedulePresets";
import GlobalSchedule from "./schedule/GlobalSchedule";
import ScheduleDayRow, { type DayScheduleData, type DayBreak } from "./schedule/ScheduleDayRow";
import FolgasTab from "./schedule/FolgasTab";
import ExcecoesTab from "./schedule/ExcecoesTab";

const timeOptions: string[] = [];
for (let h = 6; h <= 23; h++) {
  timeOptions.push(`${String(h).padStart(2, "0")}:00`);
  timeOptions.push(`${String(h).padStart(2, "0")}:30`);
}

const dayNames = [
  { day: "Segunda-feira", short: "Seg" },
  { day: "Terça-feira", short: "Ter" },
  { day: "Quarta-feira", short: "Qua" },
  { day: "Quinta-feira", short: "Qui" },
  { day: "Sexta-feira", short: "Sex" },
  { day: "Sábado", short: "Sáb" },
  { day: "Domingo", short: "Dom" },
];

const makeDefault = (): DayScheduleData[] => [
  { day: "Segunda-feira", short: "Seg", open: "08:00", close: "19:00", breaks: [{ start: "12:00", end: "13:00" }], active: true },
  { day: "Terça-feira", short: "Ter", open: "08:00", close: "19:00", breaks: [{ start: "12:00", end: "13:00" }], active: true },
  { day: "Quarta-feira", short: "Qua", open: "08:00", close: "19:00", breaks: [{ start: "12:00", end: "13:00" }], active: true },
  { day: "Quinta-feira", short: "Qui", open: "08:00", close: "19:00", breaks: [{ start: "12:00", end: "13:00" }], active: true },
  { day: "Sexta-feira", short: "Sex", open: "08:00", close: "20:00", breaks: [{ start: "12:00", end: "13:00" }], active: true },
  { day: "Sábado", short: "Sáb", open: "08:00", close: "17:00", breaks: [], active: true },
  { day: "Domingo", short: "Dom", open: "", close: "", breaks: [], active: false },
];

const fromBarberSchedule = (bs: BarberSchedule[]): DayScheduleData[] =>
  bs.map((s) => ({
    ...s,
    breaks: s.hasBreak && s.breakStart && s.breakEnd ? [{ start: s.breakStart, end: s.breakEnd }] : [],
  }));

const toBarberSchedule = (ds: DayScheduleData[]): BarberSchedule[] =>
  ds.map((d) => ({
    day: d.day,
    short: d.short,
    open: d.open,
    close: d.close,
    breakStart: d.breaks[0]?.start || "",
    breakEnd: d.breaks[0]?.end || "",
    hasBreak: d.breaks.length > 0,
    active: d.active,
  }));

interface BarberScheduleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  barber: Barber;
  onSave: (barberId: string, schedule: BarberSchedule[]) => Promise<void>;
}

const BarberScheduleDialog = ({ open, onOpenChange, barber, onSave }: BarberScheduleDialogProps) => {
  const [schedule, setSchedule] = useState<DayScheduleData[]>(makeDefault);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("horarios");
  const [defaultOpen, setDefaultOpen] = useState("08:00");
  const [defaultClose, setDefaultClose] = useState("19:00");

  useEffect(() => {
    if (open) {
      setSchedule(
        barber.schedule?.length
          ? fromBarberSchedule(barber.schedule)
          : makeDefault()
      );
      setActiveTab("horarios");
    }
  }, [open, barber]);

  const activePreset = detectPreset(
    toBarberSchedule(schedule)
  );

  const toggleDay = (i: number) => {
    setSchedule((prev) => prev.map((h, idx) => idx === i ? { ...h, active: !h.active } : h));
  };

  const updateField = (i: number, field: string, value: string) => {
    setSchedule((prev) => prev.map((h, idx) => idx === i ? { ...h, [field]: value } : h));
  };

  const copyToAll = (i: number) => {
    const src = schedule[i];
    setSchedule((prev) =>
      prev.map((h, idx) => {
        if (idx === i || !h.active) return h;
        return { ...h, open: src.open, close: src.close, breaks: src.breaks.map((b) => ({ ...b })) };
      })
    );
    toast.success("Horário copiado para os outros dias ativos");
  };

  const addBreak = (i: number) => {
    setSchedule((prev) =>
      prev.map((h, idx) => idx === i ? { ...h, breaks: [...h.breaks, { start: "12:00", end: "13:00" }] } : h)
    );
  };

  const removeBreak = (i: number, bi: number) => {
    setSchedule((prev) =>
      prev.map((h, idx) => idx === i ? { ...h, breaks: h.breaks.filter((_, j) => j !== bi) } : h)
    );
  };

  const updateBreak = (i: number, bi: number, field: "start" | "end", value: string) => {
    setSchedule((prev) =>
      prev.map((h, idx) =>
        idx === i
          ? { ...h, breaks: h.breaks.map((b, j) => j === bi ? { ...b, [field]: value } : b) }
          : h
      )
    );
  };

  const applyPreset = (presetId: string) => {
    const days = getPresetDays(presetId);
    if (!days) return;
    setSchedule((prev) =>
      prev.map((h, i) => ({ ...h, active: days.includes(i) }))
    );
  };

  const applyGlobalSchedule = () => {
    setSchedule((prev) =>
      prev.map((h) => h.active ? { ...h, open: defaultOpen, close: defaultClose } : h)
    );
  };

  const resetSchedule = () => {
    setSchedule(makeDefault());
    toast.success("Horários restaurados ao padrão");
  };

  const handleSave = async () => {
    const bs = toBarberSchedule(schedule);
    for (const h of bs) {
      if (h.active && (!h.open || !h.close)) {
        toast.error(`Preencha os horários de ${h.day}`);
        return;
      }
      if (h.active && h.open >= h.close) {
        toast.error(`Horário inválido em ${h.day}`);
        return;
      }
    }
    setSaving(true);
    try {
      await onSave(barber.id, bs);
      toast.success(`Horários de ${barber.name} salvos!`);
      onOpenChange(false);
    } catch {
      toast.error("Erro ao salvar horários");
    } finally {
      setSaving(false);
    }
  };

  const activeDays = schedule.filter((h) => h.active).length;
  const totalMinutes = schedule.reduce((acc, h) => {
    if (!h.active || !h.open || !h.close) return acc;
    const [oh, om] = h.open.split(":").map(Number);
    const [ch, cm] = h.close.split(":").map(Number);
    let total = (ch * 60 + cm) - (oh * 60 + om);
    for (const b of h.breaks) {
      if (b.start && b.end) {
        const [bsh, bsm] = b.start.split(":").map(Number);
        const [beh, bem] = b.end.split(":").map(Number);
        total -= (beh * 60 + bem) - (bsh * 60 + bsm);
      }
    }
    return acc + total;
  }, 0);

  // Find next inactive day
  const nextFolga = schedule.find((h) => !h.active);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-[480px] p-0 flex flex-col">
        <SheetHeader className="p-5 pb-0">
          <div className="flex items-center gap-3 mb-4">
            {barber.photo ? (
              <img src={barber.photo} alt={barber.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary/30" />
            ) : (
              <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-primary-foreground font-bold text-sm">
                {barber.initials}
              </div>
            )}
            <div>
              <SheetTitle className="font-display text-base">{barber.name}</SheetTitle>
              <SheetDescription className="text-xs">{barber.role}</SheetDescription>
            </div>
          </div>

          {/* Summary cards */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="p-2.5 rounded-lg bg-secondary/50 text-center">
              <p className="text-lg font-bold font-display text-primary">{activeDays}</p>
              <p className="text-[10px] text-muted-foreground leading-tight">dias ativos</p>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 text-center">
              <p className="text-lg font-bold font-display text-primary">
                {Math.floor(totalMinutes / 60)}h{totalMinutes % 60 > 0 ? `${totalMinutes % 60}` : ""}
              </p>
              <p className="text-[10px] text-muted-foreground leading-tight">por semana</p>
            </div>
            <div className="p-2.5 rounded-lg bg-secondary/50 text-center">
              <CalendarOff size={14} className="mx-auto mb-0.5 text-primary" />
              <p className="text-[10px] text-muted-foreground leading-tight">
                {nextFolga ? nextFolga.short : "Nenhuma"}
              </p>
            </div>
          </div>
        </SheetHeader>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
          <TabsList className="mx-5 mb-0 grid grid-cols-3 bg-secondary/50">
            <TabsTrigger value="horarios" className="text-xs data-[state=active]:bg-card">
              <Clock size={14} className="mr-1.5" /> Horários
            </TabsTrigger>
            <TabsTrigger value="folgas" className="text-xs data-[state=active]:bg-card">
              Folgas
            </TabsTrigger>
            <TabsTrigger value="excecoes" className="text-xs data-[state=active]:bg-card">
              Exceções
            </TabsTrigger>
          </TabsList>

          <TabsContent value="horarios" className="flex-1 overflow-y-auto px-5 pb-2 mt-4 space-y-4">
            <SchedulePresets onApplyPreset={applyPreset} activePreset={activePreset} />

            <GlobalSchedule
              defaultOpen={defaultOpen}
              defaultClose={defaultClose}
              onChangeOpen={setDefaultOpen}
              onChangeClose={setDefaultClose}
              onApplyAll={applyGlobalSchedule}
              timeOptions={timeOptions}
            />

            <div className="space-y-2">
              {schedule.map((d, i) => (
                <ScheduleDayRow
                  key={d.day}
                  data={d}
                  index={i}
                  timeOptions={timeOptions}
                  onToggle={() => toggleDay(i)}
                  onUpdate={(field, value) => updateField(i, field, value)}
                  onCopyToAll={() => copyToAll(i)}
                  onAddBreak={() => addBreak(i)}
                  onRemoveBreak={(bi) => removeBreak(i, bi)}
                  onUpdateBreak={(bi, field, value) => updateBreak(i, bi, field, value)}
                />
              ))}
            </div>
          </TabsContent>

          <TabsContent value="folgas" className="flex-1 overflow-y-auto px-5">
            <FolgasTab />
          </TabsContent>

          <TabsContent value="excecoes" className="flex-1 overflow-y-auto px-5">
            <ExcecoesTab />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="border-t border-border p-4 flex items-center gap-2">
          <button
            onClick={resetSchedule}
            className="inline-btn flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-2 rounded-lg hover:bg-secondary min-h-0 min-w-0"
          >
            <RotateCcw size={14} /> Restaurar
          </button>
          <div className="flex-1" />
          <Button variant="outline" onClick={() => onOpenChange(false)} className="text-xs h-9">
            Cancelar
          </Button>
          <Button onClick={handleSave} disabled={saving} className="gold-gradient text-primary-foreground text-xs h-9">
            {saving ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default BarberScheduleDialog;
