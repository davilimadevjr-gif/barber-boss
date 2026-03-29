import { memo } from "react";
import { motion } from "framer-motion";
import { Clock, DollarSign, Scissors, MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import type { Service } from "@/types";

interface ServiceCardProps {
  service: Service;
  index: number;
  onEdit: (service: Service) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

const ServiceCardInner = ({ service, index, onEdit, onDelete, onToggleActive }: ServiceCardProps) => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }} className="glass-card overflow-hidden">
      {service.photo && (
        <div className="w-full h-32 overflow-hidden">
          <img src={service.photo} alt={service.name} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-4 sm:p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            {!service.photo && (
              <div className="p-2.5 rounded-lg bg-primary/10">
                <Scissors size={20} className="text-primary" />
              </div>
            )}
            <div>
              <h3 className="font-semibold text-sm sm:text-base">{service.name}</h3>
              <p className="text-xs text-muted-foreground">{service.description}</p>
            </div>
          </div>
          <div className="relative">
            <button onClick={() => setMenuOpen(!menuOpen)} aria-label="Mais opções" className="text-muted-foreground hover:text-foreground min-h-0 min-w-0 p-1">
              <MoreVertical size={16} />
            </button>
            {menuOpen && (
              <div className="absolute right-0 top-8 z-20 bg-card border border-border rounded-lg shadow-lg py-1 w-36">
                <button onClick={() => { onEdit(service); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm hover:bg-secondary min-h-0 text-left">
                  <Pencil size={14} /> Editar
                </button>
                <button onClick={() => { onDelete(service.id); setMenuOpen(false); }} className="flex items-center gap-2 w-full px-3 py-2 text-sm text-destructive hover:bg-secondary min-h-0 text-left">
                  <Trash2 size={14} /> Excluir
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4 mt-4 pt-3 border-t border-border">
          <div className="flex items-center gap-1.5 text-sm"><Clock size={14} className="text-muted-foreground" /> {service.duration} min</div>
          <div className="flex items-center gap-1.5 text-sm font-semibold"><DollarSign size={14} className="text-primary" /> R$ {service.price}</div>
          <button onClick={() => onToggleActive(service.id)} className={`ml-auto text-xs px-2 py-1 rounded-full cursor-pointer min-h-0 min-w-0 ${service.active ? "bg-success/20 text-success" : "bg-muted text-muted-foreground"}`}>
            {service.active ? "Ativo" : "Inativo"}
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const ServiceCard = memo(ServiceCardInner);

export default ServiceCard;
