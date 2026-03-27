import { memo } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, Clock, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Barber } from "@/types";

interface BarberCardProps {
  barber: Barber;
  index: number;
  onEdit: (barber: Barber) => void;
  onDelete: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onSchedule: (barber: Barber) => void;
}

const BarberCardInner = ({ barber, index, onEdit, onDelete, onToggleStatus, onSchedule }: BarberCardProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="glass-card p-4 sm:p-5">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          {barber.photo ? (
            <img src={barber.photo} alt={barber.name} className="w-12 h-12 rounded-full object-cover border-2 border-primary/30" />
          ) : (
            <div className="w-12 h-12 rounded-full gold-gradient flex items-center justify-center text-primary-foreground font-bold">{barber.initials}</div>
          )}
          <div>
            <h3 className="font-semibold text-sm sm:text-base">{barber.name}</h3>
            <p className="text-xs sm:text-sm text-muted-foreground">{barber.role}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => onToggleStatus(barber.id)} className={`text-xs px-2 py-1 rounded-full cursor-pointer min-h-0 min-w-0 ${barber.status === "ativo" ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>
            {barber.status}
          </button>
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Mais opções" className="text-muted-foreground hover:text-foreground min-h-0 min-w-0 p-1">
              <MoreVertical size={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 z-20 bg-card border border-border rounded-lg shadow-lg py-1 w-36">
                <button onClick={() => { onEdit(barber); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-secondary min-h-0 text-left">
                  <Pencil size={14} /> Editar
                </button>
                <button onClick={() => { onSchedule(barber); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-secondary min-h-0 text-left">
                  <Clock size={14} /> Horários
                </button>
                <button onClick={() => { onDelete(barber.id); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-secondary min-h-0 text-left">
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="space-y-1.5 text-sm text-muted-foreground mb-4">
        <div className="flex items-center gap-2"><Phone size={14} /> {barber.phone}</div>
        <div className="flex items-center gap-2"><Mail size={14} /> {barber.email}</div>
      </div>
      <div className="flex flex-wrap gap-1.5 mb-4">
        {barber.specialties.map(s => (
          <span key={s} className="text-xs px-2 py-1 rounded-md bg-primary/10 text-primary">{s}</span>
        ))}
      </div>
      {barber.schedule && barber.schedule.length > 0 && (
        <div className="mb-4 p-2 rounded-md bg-secondary/30">
          <p className="text-xs text-muted-foreground mb-1 flex items-center gap-1"><Clock size={12} /> Horários configurados</p>
          <p className="text-xs text-foreground/70">
            {barber.schedule.filter(s => s.active).map(s => s.short).join(", ")}
          </p>
        </div>
      )}
      <div className="flex items-center justify-end pt-3 border-t border-border">
        <div className="flex items-center gap-1 text-sm text-muted-foreground"><Clock size={14} /> {barber.appointments} atendimentos</div>
      </div>
    </motion.div>
  );
};

const BarberCard = memo(BarberCardInner);

export default BarberCard;
