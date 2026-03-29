import { useState } from "react";
import { motion } from "framer-motion";
import { Calendar, User, Scissors, CreditCard, ChevronRight, Check } from "lucide-react";

interface ConfirmScreenProps {
  services: { id: string; name: string; price: number; duration: number }[];
  barber?: { id: string; name: string; avatar: string };
  date?: { day: string; date: number; month: string };
  time: string | null;
  total: number;
  duration: number;
  onConfirm: () => void;
}

const ConfirmScreen = ({ services, barber, date, time, total, duration, onConfirm }: ConfirmScreenProps) => {
  const [confirmed, setConfirmed] = useState(false);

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
            Você receberá uma notificação de lembrete antes do horário.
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
          <div>
            <h2 className="font-display text-xl font-bold">Confirmar agendamento</h2>
            <p className="text-sm text-muted-foreground">Revise os detalhes antes de confirmar</p>
          </div>

          <div className="glass-card p-5 space-y-4">
            <div className="flex items-center gap-3 pb-4 border-b border-border">
              <Calendar size={18} className="text-primary" />
              <div>
                <p className="text-sm font-medium">
                  {date?.day}, {date?.date} de {date?.month}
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
            onClick={() => setConfirmed(true)}
            className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-semibold text-base hover:opacity-90 transition-opacity"
          >
            Confirmar Agendamento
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
