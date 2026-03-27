import { motion } from "framer-motion";

interface DateItem {
  day: string;
  date: number;
  month: string;
  available: boolean;
}

interface DateTimeScreenProps {
  dates: DateItem[];
  timeSlots: string[];
  unavailable: string[];
  selectedDate: number | null;
  selectedTime: string | null;
  onSelectDate: (d: number) => void;
  onSelectTime: (t: string) => void;
  onNext: () => void;
}

const DateTimeScreen = ({
  dates, timeSlots, unavailable, selectedDate, selectedTime,
  onSelectDate, onSelectTime, onNext,
}: DateTimeScreenProps) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    exit={{ opacity: 0, x: -20 }}
    className="px-4 py-6 space-y-6"
  >
    <div>
      <h2 className="font-display text-xl font-bold">Data e horário</h2>
      <p className="text-sm text-muted-foreground">Março 2026</p>
    </div>

    <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
      {dates.map((d) => (
        <button
          key={d.date}
          disabled={!d.available}
          onClick={() => onSelectDate(d.date)}
          className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl min-w-[60px] transition-all ${
            selectedDate === d.date
              ? "gold-gradient text-primary-foreground"
              : d.available
              ? "glass-card hover:border-primary/30"
              : "bg-secondary/50 opacity-40 cursor-not-allowed"
          }`}
        >
          <span className="text-xs font-medium">{d.day}</span>
          <span className="text-lg font-bold">{d.date}</span>
        </button>
      ))}
    </div>

    {selectedDate && (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h3 className="text-sm font-medium mb-3">Horários disponíveis</h3>
        <div className="grid grid-cols-3 gap-2">
          {timeSlots.map((time) => {
            const isUnavailable = unavailable.includes(time);
            const isSelected = selectedTime === time;
            return (
              <button
                key={time}
                disabled={isUnavailable}
                onClick={() => onSelectTime(time)}
                className={`py-3 rounded-lg text-sm font-medium transition-all ${
                  isSelected
                    ? "gold-gradient text-primary-foreground"
                    : isUnavailable
                    ? "bg-secondary/50 text-muted-foreground/30 cursor-not-allowed line-through"
                    : "glass-card hover:border-primary/30"
                }`}
              >
                {time}
              </button>
            );
          })}
        </div>
      </motion.div>
    )}

    {selectedDate && selectedTime && (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="sticky bottom-4">
        <button
          onClick={onNext}
          className="w-full py-4 rounded-xl gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
        >
          Revisar agendamento
        </button>
      </motion.div>
    )}
  </motion.div>
);

export default DateTimeScreen;
