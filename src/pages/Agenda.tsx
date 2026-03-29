import { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Plus, RotateCcw, ChevronRight as ChevronRightIcon, Search, User as UserIcon } from "lucide-react";
import { startOfMonth, endOfMonth, differenceInDays } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import PeriodFilter from "@/components/shared/PeriodFilter";
import type { DateRange } from "@/types";
import BarberFilter from "@/components/shared/BarberFilter";
import { useAsync } from "@/hooks/useAsync";
import { getAppointments, updateAppointmentStatus, createAppointment } from "@/services/appointmentService";
import { getBarbers } from "@/services/barberService";
import { getServices } from "@/services/barbershopService";
import { supabase } from "@/integrations/supabase/client";

interface LayoutAppointment {
  id: string;
  time: string;
  barber: string;
  client: string;
  service: string;
  duration: number;
  date?: string;
  status?: string;
}

const hours = ["08:00", "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00", "19:00"];

const generateDays = (offset: number) => {
  const base = new Date();
  base.setDate(base.getDate() - base.getDay() + offset * 7);
  const dayNames = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(base);
    d.setDate(d.getDate() + i);
    return { 
      day: dayNames[d.getDay()], 
      date: d.getDate(), 
      month: d.getMonth() + 1, 
      full: d,
      iso: d.toISOString().split("T")[0]
    };
  });
};

const Agenda = () => {
  const [view, setView] = useState<"dia" | "semana">("dia");
  const [weekOffset, setWeekOffset] = useState(0);
  const [dayOffset, setDayOffset] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailApt, setDetailApt] = useState<LayoutAppointment | null>(null);
  
  const [form, setForm] = useState({ 
    clientId: "", 
    serviceId: "", 
    barberId: "", 
    date: new Date().toISOString().split("T")[0],
    time: "08:00" 
  });
  
  const [period, setPeriod] = useState<DateRange>({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) });
  const [selectedBarbers, setSelectedBarbers] = useState<string[]>([]);

  const TODAY = useMemo(() => new Date(), []);
  
  const currentDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + dayOffset);
    return d;
  }, [dayOffset]);

  // Sync Period Filter with Agenda Date
  useEffect(() => {
    const diff = differenceInDays(period.from, TODAY);
    setDayOffset(diff);
  }, [period.from, TODAY]);

  const dateStr = currentDate.toLocaleDateString("pt-BR", { day: "numeric", month: "long", year: "numeric" });
  const days = generateDays(weekOffset);
  const isoDate = currentDate.toISOString().split("T")[0];

  // Data Fetching
  const { data: dbBarbers } = useAsync(getBarbers);
  const { data: dbServices } = useAsync(getServices);
  const { data: dbClients } = useAsync(async () => {
    const { data } = await supabase.from('clients').select('id, name, phone').limit(50);
    return data || [];
  });

  const barbersList = useMemo(() => dbBarbers?.map(b => b.name) || [], [dbBarbers]);

  const { data: apiInitialApts, refetch: refetchApts } = useAsync(() => {
    if (view === "dia") {
      return getAppointments({ date: isoDate });
    } else {
      const start = days[0].iso;
      const end = days[6].iso;
      return getAppointments({ from: start, to: end });
    }
  });

  const appointments = useMemo<LayoutAppointment[]>(() => {
    return (apiInitialApts || [])
      .filter(a => a.status === 'confirmed' || a.status === 'pending')
      .map(a => ({
        id: a.id,
        time: a.time,
        barber: a.barberName,
        client: a.clientName,
        service: a.serviceName,
        duration: a.duration / 30,
        date: a.date,
        status: a.status
      }));
  }, [apiInitialApts]);

  const { data: upcomingWeeklyApts, refetch: refetchUpcoming } = useAsync(() => {
    const start = new Date().toISOString().split("T")[0];
    const end = new Date(new Date().setDate(new Date().getDate() + 7)).toISOString().split("T")[0];
    return getAppointments({ from: start, to: end });
  });

  const nextSevenDaysApts = useMemo<LayoutAppointment[]>(() => {
    return (upcomingWeeklyApts || [])
      .filter(a => a.status === 'confirmed' || a.status === 'pending')
      .map(a => ({
        id: a.id,
        time: a.time,
        barber: a.barberName,
        client: a.clientName,
        service: a.serviceName,
        duration: (a.duration || 30) / 30,
        date: a.date,
        status: a.status
      }))
      .sort((a, b) => {
        const timeA = new Date(`${a.date}T${a.time || '00:00'}`).getTime();
        const timeB = new Date(`${b.date}T${b.time || '00:00'}`).getTime();
        return timeA - timeB;
      });
  }, [upcomingWeeklyApts]);

  useEffect(() => {
    refetchApts();
    refetchUpcoming();
  }, [isoDate, view, refetchApts, refetchUpcoming]);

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

  const handleAddAppointment = async () => {
    if (!form.clientId || !form.serviceId || !form.barberId) {
      toast.error("Preencha todos os campos obrigatórios");
      return;
    }

    const service = dbServices?.find(s => s.id === form.serviceId);
    if (!service) return;

    try {
      await createAppointment({
        clientId: form.clientId,
        barberId: form.barberId,
        serviceId: form.serviceId,
        date: form.date,
        time: form.time,
        duration: service.duration,
        value: service.price
      });
      
      toast.success("Agendamento criado com sucesso!");
      setDialogOpen(false);
      refetchApts();
      refetchUpcoming();
    } catch (err) {
      toast.error("Erro ao criar agendamento");
    }
  };

  const handleDeleteApt = async (id: string) => {
    try {
      await updateAppointmentStatus(id, "cancelled");
      toast.success("Agendamento cancelado!");
      setDetailApt(null);
      refetchApts();
      refetchUpcoming();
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
              <button onClick={clearFilters} className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
                <RotateCcw size={14} /> Limpar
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
          <span className="text-xs sm:text-sm font-medium min-w-[150px] text-center font-display">{dateStr}</span>
          <button aria-label="Próximo dia" onClick={() => view === "dia" ? setDayOffset(d => d + 1) : setWeekOffset(w => w + 1)} className="p-2 rounded-lg hover:bg-secondary transition-colors">
            <ChevronRight size={18} className="text-muted-foreground" />
          </button>
        </div>
      </div>

      {/* Main Grid View */}
      {view === "dia" ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
            <div className="min-w-[600px]">
              <div className="grid border-b border-border bg-muted/20" style={{ gridTemplateColumns: `80px repeat(${visibleBarbers.length}, 1fr)` }}>
                <div className="p-3 text-xs text-muted-foreground font-medium flex items-center justify-center border-r border-border/50">Hora</div>
                {visibleBarbers.map(b => (
                  <div key={b} className="p-3 text-sm font-display font-bold text-center border-l border-border/50 bg-card/50">{b}</div>
                ))}
              </div>
              {hours.map(hour => (
                <div key={hour} className="border-b border-border/50 hover:bg-secondary/20 transition-colors" style={{ display: "grid", gridTemplateColumns: `80px repeat(${visibleBarbers.length}, 1fr)` }}>
                  <div className="p-3 text-xs text-muted-foreground font-mono flex items-center justify-center border-r border-border/50">{hour}</div>
                  {visibleBarbers.map(barber => {
                    const apt = filteredAppointments.find(a => a.time === hour && a.barber === barber);
                    return (
                      <div key={barber} className="p-1 border-l border-border/50 min-h-[60px] relative">
                        {apt ? (
                          <motion.div
                            whileHover={{ scale: 1.01 }}
                            onClick={() => setDetailApt(apt)}
                            className="absolute inset-1 shadow-sm bg-primary/20 border-l-4 border-l-primary rounded-md p-2 cursor-pointer hover:bg-primary/30 transition-all z-10"
                          >
                            <p className="text-[11px] font-bold truncate leading-tight">{apt.client}</p>
                            <p className="text-[10px] text-muted-foreground truncate leading-tight mt-0.5">{apt.service}</p>
                          </motion.div>
                        ) : (
                          <div
                            onClick={() => { 
                               const barberId = dbBarbers?.find(b => b.name === barber)?.id;
                               setForm({ ...form, time: hour, barberId: barberId || "", date: isoDate }); 
                               setDialogOpen(true); 
                            }}
                            className="h-full w-full opacity-0 hover:opacity-100 bg-primary/5 cursor-pointer transition-opacity flex items-center justify-center"
                          >
                            <Plus size={14} className="text-primary/40" />
                          </div>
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
            <div className="min-w-[800px]">
              <div className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border bg-muted/20">
                <div className="p-3 border-r border-border/50" />
                {days.map(d => (
                  <div key={d.date} className={`p-3 text-xs sm:text-sm font-display font-medium text-center border-l border-border/50 ${d.iso === TODAY.toISOString().split('T')[0] ? 'bg-primary/10 text-primary' : 'bg-card/30'}`}>
                    <span className="block text-[10px] uppercase opacity-60 font-bold">{d.day}</span>
                    <span className="text-base font-bold">{d.date}</span>
                  </div>
                ))}
              </div>
              {hours.slice(0, 10).map(hour => (
                <div key={hour} className="grid grid-cols-[80px_repeat(7,1fr)] border-b border-border/50 group">
                  <div className="p-3 text-xs text-muted-foreground font-mono flex items-center justify-center border-r border-border/50">{hour}</div>
                  {days.map(d => (
                    <div
                      key={d.date}
                      onClick={() => { setForm({ ...form, time: hour, date: d.iso }); setDialogOpen(true); }}
                      className="p-1 border-l border-border/50 min-h-[50px] hover:bg-secondary/30 cursor-pointer transition-colors relative"
                    >
                      {appointments.filter(a => a.time === hour && a.date === d.iso).map(apt => (
                        <div key={apt.id} className="bg-primary/20 border-l-2 border-l-primary rounded p-1 mb-1 shadow-sm">
                          <p className="text-[10px] font-bold truncate leading-none">{apt.client}</p>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Upcoming Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
        <div className="flex items-center gap-2 px-1">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <h3 className="text-lg font-bold font-display">Próximos da Semana</h3>
          <span className="ml-auto text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full border border-border/50">7 Dias</span>
        </div>

        {nextSevenDaysApts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {nextSevenDaysApts.map((apt) => (
              <div 
                key={apt.id} 
                onClick={() => setDetailApt(apt)}
                className="glass-card p-4 border-l-4 border-primary hover:bg-secondary/40 transition-all cursor-pointer group flex flex-col gap-3"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                      <UserIcon size={18} className="text-primary" />
                    </div>
                    <div>
                      <p className="font-bold text-sm leading-tight">{apt.client}</p>
                      <p className="text-[11px] text-muted-foreground mt-0.5">{apt.barber}</p>
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-black text-primary bg-primary/10 px-2 py-1 rounded tracking-tighter shadow-sm">
                    {apt.status === 'pending' ? 'Pendente' : 'Confirmado'}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1 pt-3 border-t border-border/50">
                  <span className="text-xs font-bold text-foreground/80 flex items-center gap-1.5">
                    <ChevronRightIcon size={14} className="text-primary" /> 
                    {apt.service}
                  </span>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground uppercase font-medium">{new Date(apt.date || '').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</p>
                    <p className="text-xs font-mono font-bold text-primary">{apt.time}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="glass-card p-12 flex flex-col items-center justify-center text-center space-y-3 opacity-80">
            <div className="w-16 h-16 rounded-full bg-secondary/50 flex items-center justify-center text-muted-foreground border border-border">
              <RotateCcw size={32} />
            </div>
            <div>
              <p className="font-bold text-foreground">Agenda livre!</p>
              <p className="text-xs text-muted-foreground">Nenhum agendamento para os próximos dias.</p>
            </div>
          </div>
        )}
      </motion.div>

      {/* Add Appointment Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md p-0 overflow-hidden border-none bg-background/95 backdrop-blur-xl supports-[backdrop-filter]:bg-background/80">
          <div className="h-2 gold-gradient" />
          <div className="p-6 pt-2">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-2xl font-black font-display tracking-tight">NOVO AGENDAMENTO</DialogTitle>
              <p className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Reserva de horários rápida</p>
            </DialogHeader>
            
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest pl-1">Cliente</label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                  <select 
                    value={form.clientId} 
                    onChange={e => setForm({ ...form, clientId: e.target.value })} 
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary/50 border border-border/50 focus:border-primary focus:ring-1 focus:ring-primary outline-none text-sm transition-all appearance-none cursor-pointer"
                  >
                    <option value="">Selecionar Cliente...</option>
                    {dbClients?.map(c => <option key={c.id} value={c.id}>{c.name} ({c.phone})</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest pl-1">Serviço</label>
                  <select 
                    value={form.serviceId} 
                    onChange={e => setForm({ ...form, serviceId: e.target.value })} 
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border/50 focus:border-primary outline-none text-sm cursor-pointer"
                  >
                    <option value="">Serviço...</option>
                    {dbServices?.map(s => <option key={s.id} value={s.id}>{s.name} - R${s.price}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest pl-1">Barbeiro</label>
                  <select 
                    value={form.barberId} 
                    onChange={e => setForm({ ...form, barberId: e.target.value })} 
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border/50 focus:border-primary outline-none text-sm cursor-pointer"
                  >
                    <option value="">Barbeiro...</option>
                    {dbBarbers?.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest pl-1">Data</label>
                  <input 
                    type="date"
                    value={form.date} 
                    onChange={e => setForm({ ...form, date: e.target.value })} 
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border/50 focus:border-primary outline-none text-sm cursor-pointer"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] uppercase font-black text-muted-foreground tracking-widest pl-1">Horário</label>
                  <select 
                    value={form.time} 
                    onChange={e => setForm({ ...form, time: e.target.value })} 
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-border/50 focus:border-primary outline-none text-sm cursor-pointer"
                  >
                    {hours.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>

              <div className="pt-4">
                <button 
                  onClick={handleAddAppointment} 
                  className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-black text-sm uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all shadow-lg overflow-hidden group relative"
                >
                  <span className="relative z-10">Confirmar Agendamento</span>
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </button>
                <button 
                  onClick={() => setDialogOpen(false)}
                  className="w-full py-3 mt-2 text-xs font-bold text-muted-foreground hover:text-foreground transition-colors"
                >
                  VOLTAR
                </button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Detail Dialog */}
      <Dialog open={!!detailApt} onOpenChange={() => setDetailApt(null)}>
        <DialogContent className="max-w-sm p-6 bg-card border-border shadow-2xl">
          <DialogHeader className="mb-4">
            <DialogTitle className="font-display text-xl font-bold flex items-center gap-2">
              <Search className="text-primary" size={20} /> Detalhes do Horário
            </DialogTitle>
          </DialogHeader>
          {detailApt && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-secondary/30 border border-border/50 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                    {detailApt.client[0]}
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground block leading-none mb-1">Cliente</span>
                    <span className="text-base font-bold leading-none">{detailApt.client}</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-2 border-t border-border/20">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-0.5">Serviço</span>
                    <span className="text-sm font-semibold">{detailApt.service}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-muted-foreground block mb-0.5">Profissional</span>
                    <span className="text-sm font-semibold">{detailApt.barber}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/20">
                  <span className="text-sm font-bold text-foreground flex items-center gap-2">
                    {new Date(detailApt.date || '').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-primary/10 text-primary font-black text-sm">
                    {detailApt.time}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button 
                  onClick={() => handleDeleteApt(detailApt.id)} 
                  className="w-full py-3.5 rounded-xl bg-destructive/10 text-destructive font-bold text-sm hover:bg-destructive/20 active:scale-[0.98] transition-all"
                >
                  CANCELAR AGENDAMENTO
                </button>
                <button 
                  onClick={() => setDetailApt(null)}
                  className="w-full py-2.5 text-xs font-bold text-muted-foreground"
                >
                  FECHAR
                </button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Agenda;
