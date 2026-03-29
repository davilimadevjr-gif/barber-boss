import { motion } from "framer-motion";
import { Clock, Scissors, Check, ArrowLeft } from "lucide-react";
import type { Service } from "@/types";

interface ServicesScreenProps {
  services: Service[];
  selected: string[];
  onToggle: (id: string) => void;
  total: number;
  duration: number;
  onNext: () => void;
}

const ServicesScreen = ({ services, selected, onToggle, total, duration, onNext }: ServicesScreenProps) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="px-4 py-6 space-y-5"
  >
    <div>
      <h2 className="font-display text-xl font-bold">Escolha os serviços</h2>
      <p className="text-sm text-muted-foreground">Selecione um ou mais serviços</p>
    </div>

    <div className="space-y-2">
      {services.map((service) => {
        const isSelected = selected.includes(service.id);
        return (
          <motion.div
            key={service.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onToggle(service.id)}
            className={`glass-card p-4 flex items-center justify-between cursor-pointer transition-all ${
              isSelected ? "border-primary/50 bg-primary/5" : "hover:border-primary/20"
            }`}
          >
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
                isSelected ? "gold-gradient" : "bg-secondary"
              }`}>
                <Scissors size={18} className={isSelected ? "text-primary-foreground" : "text-muted-foreground"} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{service.name}</p>
                  {service.popular && (
                    <span className="text-xs bg-primary/15 text-primary px-1.5 py-0.5 rounded-full">Popular</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock size={12} /> {service.duration} min
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm font-semibold">R$ {service.price}</span>
              <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                isSelected ? "border-primary bg-primary" : "border-muted-foreground/30"
              }`}>
                {isSelected && <Check size={14} className="text-primary-foreground" />}
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>

    {selected.length > 0 && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky bottom-4"
      >
        <button
          onClick={onNext}
          className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-semibold flex items-center justify-center gap-3 hover:opacity-90 transition-opacity"
        >
          <span>Continuar</span>
          <span className="text-sm opacity-80">R$ {total} • {duration} min</span>
          <ArrowLeft size={18} className="rotate-180" />
        </button>
      </motion.div>
    )}
  </motion.div>
);

export default ServicesScreen;
