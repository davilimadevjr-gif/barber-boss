import { toast } from "sonner";

interface GlobalScheduleProps {
  defaultOpen: string;
  defaultClose: string;
  onChangeOpen: (v: string) => void;
  onChangeClose: (v: string) => void;
  onApplyAll: () => void;
  timeOptions: string[];
}

const GlobalSchedule = ({ defaultOpen, defaultClose, onChangeOpen, onChangeClose, onApplyAll, timeOptions }: GlobalScheduleProps) => {
  return (
    <div className="flex flex-wrap items-center gap-2 p-3 rounded-lg bg-secondary/30 border border-border">
      <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">Horário padrão:</span>
      <select
        value={defaultOpen}
        onChange={(e) => onChangeOpen(e.target.value)}
        className="w-[76px] px-1.5 py-1.5 rounded-md bg-card border border-border text-xs text-center text-foreground"
      >
        {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <span className="text-xs text-muted-foreground">às</span>
      <select
        value={defaultClose}
        onChange={(e) => onChangeClose(e.target.value)}
        className="w-[76px] px-1.5 py-1.5 rounded-md bg-card border border-border text-xs text-center text-foreground"
      >
        {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
      <button
        onClick={() => {
          onApplyAll();
          toast.success("Horário aplicado a todos os dias ativos");
        }}
        className="inline-btn ml-auto px-3 py-1.5 rounded-lg text-xs font-medium bg-primary/10 text-primary hover:bg-primary/20 transition-colors min-h-0 min-w-0"
      >
        Aplicar a todos
      </button>
    </div>
  );
};

export default GlobalSchedule;
