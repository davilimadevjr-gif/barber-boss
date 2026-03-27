import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { startOfMonth, endOfMonth } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import PeriodFilter from "@/components/shared/PeriodFilter";
import type { DateRange } from "@/types";
import BarberFilter from "@/components/shared/BarberFilter";
import { useAsync } from "@/hooks/useAsync";
import { getAppointments, updateAppointmentStatus } from "@/services/appointmentService";
import { getBarbers } from "@/services/barberService";

interface LayoutAppointment {
  id: string;
  time: string;
  barber: string;
  client: string;
  service: string;
  duration: number;
}

const hours = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const generateDays = (offset: number) => {
  const base = new Date(2026, 2, 24);
  base.setDate(base.getDate() + offset * 7);
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    return { day: dayNames[d.getDay()], date: d.getDate(), month: d.getMonth() + 1, full: d };
  });
};

const Agenda = () => {
  const [view, setView] = useState<"dia" | "semana">("dia");
  const [weekOffset, setWeekOffset] = useState(0);
  const [dayOffset, setDayOffset] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailApt, setDetailApt] = useState<LayoutAppointment | null>(null);
  const [form, setForm] = useState({ client: "", service: "Corte Social", barber: "", time: "08:00" });
  const [period, setPeriod] = useState<DateRange>({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) });
  const [selectedBarbers, setSelectedBarbers] = useState<string[]>([]);

  const TODAY = useMemo(() => new Date(), []);
  
  const currentDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);

  const dateStr = currentDate.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  const days = generateDays(weekOffset);
  const isoDate = currentDate.toISOString().split("T")[0];

  const { data: dbBarbers } = useAsync(getBarbers);
  const barbersList = useMemo(() => dbBarbers?.map(b => b.name) || [], [dbBarbers]);

  const { data: apiInitialApts, refetch: refetchApts } = useAsync(() => getAppointments(view === "dia" ? isoDate : undefined));

  const appointments: LayoutAppointment[] = useMemo(() => {
    return (apiInitialApts || [])
      .filter(a => a.status === 'confirmed' || a.status === 'pending')
      .map(a => ({
        id: a.id,
        time: a.time,
        barber: a.barberName,
        client: a.clientName,
        service: a.serviceName,
        duration: a.duration / 30, // 30min slots block
      }));
  }, [apiInitialApts]);

  useEffect(() => {
    refetchApts();
  }, [isoDate, view, refetchApts]);

  const visibleBarbers = useMemo(() => {
    if (selectedBarbers.length === 0) return barbersList;
    return barbersList.filter(b => selectedBarbers.includes(b));
  }, [selectedBarbers, barbersList]);

  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => visibleBarbers.includes(a.barber));
  }, [appointments, visibleBarbers]);

  const hasActiveFilters = selectedBarbers.length > 0;

  const clearFilters = () => {
    setSelectedBarbers([]);
    setPeriod({ from: startOfMonth(TODAY), to: endOfMonth(TODAY) });
  };

  const handleAddAppointment = () => {
    // Admin appointment creation would go here (requires mapping client name to ID, barber Name to ID, and Service)
    // To be implemented via the actual form mutation if fully developed
    toast.error("Funcionalidade temporariamente desativada. Use o App do Cliente para novos agendamentos reais.");
    setDialogOpen(false);
  };

  const handleDeleteApt = async (id: string) => {
    try {
      await updateAppointmentStatus(id, "cancelled");
      toast.success("Agendamento cancelado!");
      setDetailApt(null);
      refetchApts();
    } catch {
      toast.error("Erro ao cancelar o agendamento");
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filter bar */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-3 sm:p-4">
        <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <PeriodFilter value={period} onChange={setPeriod} />
            <BarberFilter barbers={barbersList} selected={selectedBarbers} onChange={setSelectedBarbers} />
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
              >
                <RotateCcw size={14} />
                Limpar
              </button>
            )}
          </div>
          <button onClick={() => setDialogOpen(true)} className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg gold-gradient text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity whitespace-nowrap">
            <Plus size={18} /> Novo Agendamento
          </button>
        </div>
      </motion.div>

      {/* View toggle + date nav */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex bg-secondary rounded-lg p-1">
          {(["dia", "semana"] as const).map(v => (
            <button key={v} onClick={() => setView(v)} className={`px-3 sm:px-4 py-2 rounded-md text-sm font-medium transition-all capitalize min-h-0 ${view === v ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              {v}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 sm:gap-2 ml-2">
          <button aria-label="Dia anterior" onClick={() => view === "dia" ? setDayOffset(d => d - 1) : setWeekOffset(w => w - 1)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <ChevronLeft size={18} className="text-muted-foreground" />
          </button>
          <span className="text-xs sm:text-sm font-medium min-w-[120px] text-center">{dateStr}</span>
          <button aria-label="Próximo dia" onClick={() => view === "dia" ? setDayOffset(d => d + 1) : setWeekOffset(w => w + 1)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <ChevronRight size={18} className="text-muted-foreground" />
          </button>
        </div>
      </div>

      {view === "dia" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[500px]">
              <div className={`grid grid-cols-[60px_repeat(${visibleBarbers.length},1fr)] border-b border-border`} style={{ gridTemplateColumns: `60px repeat(${visibleBarbers.length}, 1fr)` }}>
                <div className="p-2 sm:p-3 text-xs text-muted-foreground font-medium">Hora</div>
                {visibleBarbers.map(b => (
                  <div key={b} className="p-2 sm:p-3 text-sm font-medium text-center border-l border-border">{b}</div>
                ))}
              </div>
              {hours.map(hour => (
                <div key={hour} className="border-b border-border/50 hover:bg-secondary/30 transition-colors" style={{ display: "grid", gridTemplateColumns: `60px repeat(${visibleBarbers.length}, 1fr)` }}>
                  <div className="p-2 sm:p-3 text-xs text-muted-foreground font-mono">{hour}</div>
                  {visibleBarbers.map(barber => {
                    const apt = filteredAppointments.find(a => a.time === hour && a.barber === barber);
                    return (
                      <div key={barber} className="p-1 sm:p-1.5 border-l border-border/50 min-h-[48px] sm:min-h-[56px]">
                        {apt ? (
                          <div
                            onClick={() => setDetailApt(apt)}
                            className="bg-primary/15 border border-primary/30 rounded-md p-1.5 sm:p-2 cursor-pointer hover:bg-primary/25 transition-colors"
                          >
                            <p className="text-xs font-medium truncate">{apt.client}</p>
                            <p className="text-xs text-muted-foreground truncate">{apt.service}</p>
                          </div>
                        ) : (
                          <div
                            onClick={() => { setForm({ ...form, time: hour, barber }); setDialogOpen(true); }}
                            className="h-full rounded-md hover:bg-secondary/50 cursor-pointer transition-colors"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[500px]">
              <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border">
                <div className="p-2" />
                {days.map(d => (
                  <div key={d.date} className="p-2 text-xs sm:text-sm font-medium text-center border-l border-border">
                    {d.day} {d.date}
                  </div>
                ))}
              </div>
              {hours.slice(0, 10).map(hour => (
                <div key={hour} className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/50">
                  <div className="p-2 text-xs text-muted-foreground font-mono">{hour}</div>
                  {days.map(d => (
                    <div
                      key={d.date}
                      onClick={() => { setForm({ ...form, time: hour }); setDialogOpen(true); }}
                      className="p-1 border-l border-border/50 min-h-[44px] hover:bg-secondary/30 cursor-pointer transition-colors"
                    >
                      {appointments.filter(a => a.time === hour).length > 0 && d.date === 24 && (
                        <div className="bg-primary/15 border border-primary/30 rounded-md p-1">
                          <p className="text-xs font-medium truncate">Agendamento</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Add Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Novo Agendamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Cliente</label>
              <input value={form.client} onChange={e => setForm({ ...form, client: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm" placeholder="Nome do cliente" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Serviço</label>
              <select value={form.service} onChange={e => setForm({ ...form, service: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm">
                {["Corte Social", "Corte Degradê", "Barba", "Corte + Barba", "Platinado", "Hidratação", "Sobrancelha"].map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Barbeiro</label>
                <select value={form.barber} onChange={e => setForm({ ...form, barber: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm">
                  {barbers.map(b => <option key={b}>{b}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Horário</label>
                <select value={form.time} onChange={e => setForm({ ...form, time: e.target.value })} className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm">
                  {hours.map(h => <option key={h}>{h}</option>)}
                </select>
              </div>
            </div>
            <button onClick={handleAddAppointment} className="w-full py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
              Confirmar Agendamento
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailApt} onOpenChange={() => setDetailApt(null)}>
        <DialogContent className="bg-card border-border max-w-sm">
          <DialogHeader>
            <DialogTitle className="font-display">Detalhes do Agendamento</DialogTitle>
          </DialogHeader>
          {detailApt && (
            <div className="space-y-3 mt-2">
              <div className="glass-card p-4 space-y-2">
                <div className="flex justify-between"><span className="text-sm text-muted-foreground">Cliente</span><span className="text-sm font-medium">{detailApt.client}</span></div>
                <div className="flex justify-between"><span className="text-sm text-muted-foreground">Serviço</span><span className="text-sm font-medium">{detailApt.service}</span></div>
                <div className="flex justify-between"><span className="text-sm text-muted-foreground">Barbeiro</span><span className="text-sm font-medium">{detailApt.barber}</span></div>
                <div className="flex justify-between"><span className="text-sm text-muted-foreground">Horário</span><span className="text-sm font-medium">{detailApt.time}</span></div>
              </div>
              <button onClick={() => handleDeleteApt(detailApt.id)} className="w-full py-3 rounded-lg bg-destructive/10 text-destructive font-semibold hover:bg-destructive/20 transition-colors">
                Cancelar Agendamento
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agenda;
