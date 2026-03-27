import type { BarberSchedule } from "@/types";

interface SchedulePresetsProps {
  onApplyPreset: (preset: string) => void;
  activePreset: string;
}

const presets = [
  { id: "seg-sex", label: "Seg–Sex", days: [0, 1, 2, 3, 4] },
  { id: "seg-sab", label: "Seg–Sáb", days: [0, 1, 2, 3, 4, 5] },
  { id: "todos", label: "Todos os dias", days: [0, 1, 2, 3, 4, 5, 6] },
  { id: "personalizado", label: "Personalizado", days: [] },
];

const SchedulePresets = ({ onApplyPreset, activePreset }: SchedulePresetsProps) => {
  return (
    <div className="flex flex-wrap gap-2">
      {presets.map((p) => (
        <button
          key={p.id}
          onClick={() => onApplyPreset(p.id)}
          className={`inline-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all min-h-0 min-w-0 ${
            activePreset === p.id
              ? "gold-gradient text-primary-foreground shadow-sm"
              : "bg-secondary text-muted-foreground hover:text-foreground hover:bg-secondary/80"
          }`}
        >
          {p.label}
        </button>
      ))}
    </div>
  );
};

export const getPresetDays = (presetId: string): number[] | null => {
  const found = presets.find((p) => p.id === presetId);
  return found && found.id !== "personalizado" ? found.days : null;
};

export const detectPreset = (schedule: BarberSchedule[]): string => {
  const activeDays = schedule.map((s, i) => (s.active ? i : -1)).filter((i) => i >= 0);
  if (activeDays.length === 5 && activeDays.every((d) => d < 5)) return "seg-sex";
  if (activeDays.length === 6 && activeDays.every((d) => d < 6)) return "seg-sab";
  if (activeDays.length === 7) return "todos";
  return "personalizado";
};

export default SchedulePresets;
