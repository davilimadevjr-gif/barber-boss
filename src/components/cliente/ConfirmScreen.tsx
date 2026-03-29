import { useState } from "react";
import { createAppointment, getMyClientId, createGuestClient } from "@/services/appointmentService";
import { useAuth } from "@/contexts/AuthContext";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Check, User, Calendar, Scissors, CreditCard, ChevronRight, Loader2 } from "lucide-react";

interface ConfirmScreenProps {
  tenantId?: string | null;
  services: { id: string; name: string; price: number; duration: number }[];
  barber?: { id: string; name: string; avatar: string };
  date: string | null; // ISO date string "2026-03-28"
  time: string | null;
  total: number;
  duration: number;
  onConfirm: () => void;
}

const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const DAY_NAMES = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

function formatDateDisplay(isoDate: string) {
  const d = new Date(isoDate + "T12:00:00");
  return {
    dayName: DAY_NAMES[d.getDay()],
    date: d.getDate(),
    month: MONTH_NAMES[d.getMonth()],
  };
}

const ConfirmScreen = ({ tenantId, services, barber, date, time, total, duration, onConfirm }: ConfirmScreenProps) => {
  const { user } = useAuth();
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [guestName, setGuestName] = useState("");
  const [guestPhone, setGuestPhone] = useState("");

  const dateDisplay = date ? formatDateDisplay(date) : null;

  const handleConfirm = async () => {
    if (!date || !time || !barber || services.length === 0) {
      toast.error("Dados incompletos para o agendamento");
      return;
    }

    try {
      setSubmitting(true);

      let clientIdToUse: string | null = null;

      if (user) {
        clientIdToUse = await getMyClientId();
      } else {
        // Guest flow
        if (!guestName || !guestPhone) {
          toast.error("Por favor, preencha seu nome e telefone");
          setSubmitting(false);
          return;
        }

        if (!tenantId) {
          toast.error("Erro interno: tenantId não encontrado");
          setSubmitting(false);
          return;
        }

        clientIdToUse = await createGuestClient({
          tenantId,
          name: guestName,
          phone: guestPhone,
        });
      }

      if (!clientIdToUse) {
        toast.error("Não foi possível processar seu perfil de cliente.");
        return;
      }

      const primaryService = services[0];

      await createAppointment({
        clientId: clientIdToUse,
        barberId: barber.id,
        serviceId: primaryService.id,
        date,
        time,
        duration,
        value: total,
      }, tenantId || undefined);

      setConfirmed(true);
      toast.success("Agendamento criado com sucesso! ✂️");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Erro ao criar agendamento";
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="px-4 py-6 space-y-5"
    >
      {confirmed ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-16 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.2, 1] }}
            transition={{ delay: 0.2 }}
            className="w-20 h-20 rounded-full gold-gradient flex items-center justify-center mb-6"
          >
            <Check size={40} className="text-primary-foreground" />
          </motion.div>
          <h2 className="font-display text-2xl font-bold mb-2">Agendamento Confirmado!</h2>
          <p className="text-muted-foreground text-sm max-w-xs">
            Seu agendamento foi salvo. Ele aparecerá na agenda do profissional.
          </p>
          <button
            onClick={onConfirm}
            className="mt-8 px-8 py-3 rounded-xl bg-secondary text-foreground font-medium hover:bg-secondary/80 transition-colors"
          >
            Voltar ao início
          </button>
        </motion.div>
      ) : (
        <>
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-xl font-bold">Confirmar agendamento</h2>
            <p className="text-sm text-muted-foreground">Revise os detalhes antes de confirmar</p>
          </div>

          {!user && (
            <div className="glass-card p-5 space-y-4 border-primary/30">
              <h3 className="text-sm font-semibold flex items-center gap-2">
                <User size={16} className="text-primary" />
                Seus dados (Agendamento rápido)
              </h3>
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="guestName" className="text-xs">Nome completo</Label>
                  <Input 
                    id="guestName" 
                    placeholder="Como deseja ser chamado?" 
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="guestPhone" className="text-xs">WhatsApp / Celular</Label>
                  <Input 
                    id="guestPhone" 
                    placeholder="(00) 00000-0000" 
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="h-10 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <Calendar size={18} className="text-primary" />
              <div>
                <p className="text-sm font-medium">
                  {dateDisplay?.dayName}, {dateDisplay?.date} de {dateDisplay?.month}
                </p>
                <p className="text-xs text-muted-foreground">às {time}</p>
              </div>
            </div>

            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <User size={18} className="text-primary" />
              <div>
                <p className="text-sm font-medium">{barber?.name || "Sem preferência"}</p>
                <p className="text-xs text-muted-foreground">Profissional</p>
              </div>
            </div>

            <div className="space-y-2">
              {services.map((s) => (
                <div key={s.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Scissors size={14} className="text-muted-foreground" />
                    <span className="text-sm">{s.name}</span>
                  </div>
                  <span className="text-sm font-medium">R$ {s.price}</span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-border flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Total estimado</p>
                <p className="font-display text-xl font-bold gold-text">R$ {total}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Duração</p>
                <p className="text-sm font-medium">{duration} min</p>
              </div>
            </div>
          </div>

          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <CreditCard size={18} className="text-primary" />
              <div className="flex-1">
                <p className="text-sm font-medium">Pagamento no local</p>
                <p className="text-xs text-muted-foreground">PIX, cartão ou dinheiro</p>
              </div>
              <ChevronRight size={16} className="text-muted-foreground" />
            </div>
          </div>

          <button
            onClick={handleConfirm}
            disabled={submitting}
            className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Criando agendamento...
              </>
            ) : (
              "Confirmar Agendamento"
            )}
          </button>

          <p className="text-xs text-center text-muted-foreground">
            Cancelamento gratuito até 2h antes do horário
          </p>
        </>
      )}
    </motion.div>
  );
};

export default ConfirmScreen;
