import { motion } from "framer-motion";
import { Star, Check } from "lucide-react";

interface BarberDisplay {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  reviews: number;
  specialty: string;
}

interface BarberScreenProps {
  barbers: BarberDisplay[];
  selected: string | null;
  onSelect: (id: string) => void;
  onNext: () => void;
}

const BarberScreen = ({ barbers, selected, onSelect, onNext }: BarberScreenProps) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="px-4 py-6 space-y-5"
  >
    <div>
      <h2 className="font-display text-xl font-bold">Escolha o barbeiro</h2>
      <p className="text-sm text-muted-foreground">Selecione seu profissional preferido</p>
    </div>

    <div className="space-y-3">
      {barbers.map((barber) => {
        const isSelected = selected === barber.id;
        return (
          <motion.div
            key={barber.id}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelect(barber.id)}
            className={`glass-card p-4 cursor-pointer transition-all ${
              isSelected ? "border-primary/50 bg-primary/5" : "hover:border-primary/20"
            }`}
          >
            <div className="flex items-center gap-4">
              <div className={`w-14 h-14 rounded-xl flex items-center justify-center text-lg font-bold transition-all ${
                isSelected ? "gold-gradient text-primary-foreground" : "bg-secondary text-muted-foreground"
              }`}>
                {barber.avatar}
              </div>
              <div className="flex-1">
                <p className="font-medium">{barber.name}</p>
                <p className="text-xs text-muted-foreground">{barber.specialty}</p>
                <div className="flex items-center gap-2 mt-1">
                  <Star size={12} className="text-primary fill-primary" />
                  <span className="text-xs font-medium">{barber.rating}</span>
                  <span className="text-xs text-muted-foreground">({barber.reviews} avaliações)</span>
                </div>
              </div>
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

    <div
      onClick={() => onSelect("0")}
      className={`glass-card p-4 cursor-pointer transition-all text-center ${
        selected === "0" ? "border-primary/50 bg-primary/5" : "hover:border-primary/20"
      }`}
    >
      <p className="text-sm text-muted-foreground">Sem preferência de barbeiro</p>
    </div>

    {selected !== null && (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="sticky bottom-4">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
        >
          Escolher horário
        </button>
      </motion.div>
    )}
  </motion.div>
);

export default BarberScreen;
