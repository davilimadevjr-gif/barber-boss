import { Copy, Coffee, Plus, Trash2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { motion, AnimatePresence } from "framer-motion";

export interface DayBreak {
  start: string;
  end: string;
}

export interface DayScheduleData {
  day: string;
  short: string;
  open: string;
  close: string;
  breaks: DayBreak[];
  active: boolean;
}

interface ScheduleDayRowProps {
  data: DayScheduleData;
  index: number;
  timeOptions: string[];
  onToggle: () => void;
  onUpdate: (field: string, value: string) => void;
  onCopyToAll: () => void;
  onAddBreak: () => void;
  onRemoveBreak: (breakIndex: number) => void;
  onUpdateBreak: (breakIndex: number, field: "start" | "end", value: string) => void;
}

const ScheduleDayRow = ({
  data, index, timeOptions, onToggle, onUpdate, onCopyToAll, onAddBreak, onRemoveBreak, onUpdateBreak,
}: ScheduleDayRowProps) => {
  return (
    <div
      className={`rounded-xl border transition-all duration-200 ${
        data.active
          ? "bg-card border-border shadow-sm"
          : "bg-secondary/20 border-transparent opacity-50"
      }`}
    >
      <div className="flex items-center gap-3 p-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold ${
            !data.active ? "bg-secondary text-muted-foreground" : "text-primary-foreground"
          }`}
          style={data.active ? {
            background: 'linear-gradient(135deg, hsl(40 60% 35%), hsl(40 70% 45%), hsl(40 80% 55%))',
          } : undefined}
        >
          {data.short}
        </div>

        <Switch checked={data.active} onCheckedChange={onToggle} />

        {data.active ? (
          <div className="flex items-center gap-1.5 flex-1 flex-wrap">
            <select value={data.open} onChange={(e) => onUpdate("open", e.target.value)}
              className="w-[72px] px-1 py-1.5 rounded-md bg-secondary border border-border text-xs text-center text-foreground">
              {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
            <span className="text-muted-foreground text-xs">—</span>
            <select value={data.close} onChange={(e) => onUpdate("close", e.target.value)}
              className="w-[72px] px-1 py-1.5 rounded-md bg-secondary border border-border text-xs text-center text-foreground">
              {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>

            <div className="ml-auto flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button onClick={onCopyToAll} className="inline-btn text-muted-foreground hover:text-primary transition-colors p-1.5 rounded-md hover:bg-primary/10 min-h-0 min-w-0">
                      <Copy size={14} />
                    </button>
                  </TooltipTrigger>
                  <TooltipContent><p>Copiar para todos os dias</p></TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">Dia de folga</span>
        )}
      </div>

      <AnimatePresence>
        {data.active && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-3 pb-3 space-y-2">
              {data.breaks.map((b, bi) => (
                <motion.div
                  key={bi}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-2 ml-[52px]"
                >
                  <Coffee size={12} className="text-primary shrink-0" />
                  <span className="text-xs text-muted-foreground shrink-0">Intervalo:</span>
                  <select value={b.start} onChange={(e) => onUpdateBreak(bi, "start", e.target.value)}
                    className="w-[72px] px-1 py-1 rounded-md bg-secondary border border-border text-xs text-center text-foreground">
                    {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span className="text-muted-foreground text-xs">—</span>
                  <select value={b.end} onChange={(e) => onUpdateBreak(bi, "end", e.target.value)}
                    className="w-[72px] px-1 py-1 rounded-md bg-secondary border border-border text-xs text-center text-foreground">
                    {timeOptions.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <button onClick={() => onRemoveBreak(bi)} className="inline-btn text-muted-foreground hover:text-destructive p-1 min-h-0 min-w-0 transition-colors">
                    <Trash2 size={12} />
                  </button>
                </motion.div>
              ))}
              <button
                onClick={onAddBreak}
                className="inline-btn flex items-center gap-1.5 ml-[52px] text-xs text-primary/70 hover:text-primary transition-colors min-h-0 min-w-0 py-1"
              >
                <Plus size={12} /> Adicionar intervalo
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ScheduleDayRow;
