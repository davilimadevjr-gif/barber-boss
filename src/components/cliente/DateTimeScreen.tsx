import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { getAvailableSlots } from "@/services/appointmentService";
import { getOperatingHours } from "@/services/barbershopService";
import type { DayHours } from "@/types";

interface DateItem {
  day: string;
  date: number;
  month: string;
  monthNum: number;
  year: number;
  fullISO: string;
  available: boolean;
}

interface DateTimeScreenProps {
  tenantId?: string | null;
  barberId: string;
  serviceDuration: number;
  selectedDate: string | null;
  selectedTime: string | null;
  onSelectDate: (isoDate: string) => void;
  onSelectTime: (t: string) => void;
  onNext: () => void;
}

const DAY_NAMES = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
const MONTH_NAMES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

function generateNext14Days(operatingHours: DayHours[]): DateItem[] {
  const items: DateItem[] = [];
  const now = new Date();
  
  for (let i = 0; i < 14; i++) {
    const d = new Date(now);
    d.setDate(d.getDate() + i);
    const dayOfWeek = d.getDay();
    
    // Map JS getDay (0=Sun) to our operating hours logic (0-6 index usually match)
    // In our DB/Service, day_of_week is typically 0=Sun or 1=Mon.
    // Let's check the operatingHours array which is sorted by day_of_week.
    const dayConfig = operatingHours[dayOfWeek];
    const isAvailable = dayConfig ? dayConfig.active : dayOfWeek !== 0;

    items.push({
      day: DAY_NAMES[dayOfWeek],
      date: d.getDate(),
      month: MONTH_NAMES[d.getMonth()],
      monthNum: d.getMonth() + 1,
      year: d.getFullYear(),
      fullISO: d.toISOString().split("T")[0],
      available: isAvailable,
    });
  }
  return items;
}

const DateTimeScreen = ({
  tenantId,
  barberId,
  serviceDuration,
  selectedDate,
  selectedTime,
  onSelectDate,
  onSelectTime,
  onNext,
}: DateTimeScreenProps) => {
  const [opHours, setOpHours] = useState<DayHours[]>([]);
  const [dates, setDates] = useState<DateItem[]>([]);
  const [timeSlots, setTimeSlots] = useState<string[]>([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  // Load operating hours once
  useEffect(() => {
    getOperatingHours(tenantId || undefined).then(hours => {
      setOpHours(hours);
      setDates(generateNext14Days(hours));
    }).catch(() => {
      // Fallback if fails
      setDates(generateNext14Days([]));
    });
  }, [tenantId]);

  // Fetch available slots when date changes
  useEffect(() => {
    if (!selectedDate || !barberId) return;

    let cancelled = false;
    setLoadingSlots(true);
    setTimeSlots([]);

    getAvailableSlots(barberId, selectedDate, serviceDuration, tenantId || undefined)
      .then((slots) => {
        if (!cancelled) setTimeSlots(slots);
      })
      .catch(() => {
        if (!cancelled) setTimeSlots([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingSlots(false);
      });

    return () => { cancelled = true; };
  }, [selectedDate, barberId, serviceDuration]);

  const selectedDateObj = dates.find((d) => d.fullISO === selectedDate);
  const headerMonth = selectedDateObj
    ? `${selectedDateObj.month} ${selectedDateObj.year}`
    : `${MONTH_NAMES[new Date().getMonth()]} ${new Date().getFullYear()}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="px-4 py-6 space-y-6"
    >
      <div>
        <h2 className="font-display text-xl font-bold">Data e horário</h2>
        <p className="text-sm text-muted-foreground">{headerMonth}</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 -mx-4 px-4 scrollbar-hide">
        {dates.map((d) => (
          <button
            key={d.fullISO}
            disabled={!d.available}
            onClick={() => {
              onSelectDate(d.fullISO);
              onSelectTime(""); // reset time when date changes
            }}
            className={`flex flex-col items-center gap-1 px-4 py-3 rounded-xl min-w-[60px] transition-all ${
              selectedDate === d.fullISO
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

          {loadingSlots ? (
            <div className="flex items-center justify-center py-8 gap-2 text-muted-foreground">
              <Loader2 size={18} className="animate-spin" />
              <span className="text-sm">Buscando horários...</span>
            </div>
          ) : timeSlots.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-sm text-muted-foreground">
                Nenhum horário disponível neste dia.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {timeSlots.map((time) => {
                const isSelected = selectedTime === time;
                return (
                  <button
                    key={time}
                    onClick={() => onSelectTime(time)}
                    className={`py-3 rounded-lg text-sm font-medium transition-all ${
                      isSelected
                        ? "gold-gradient text-primary-foreground"
                        : "glass-card hover:border-primary/30"
                    }`}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          )}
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
};

export default DateTimeScreen;
