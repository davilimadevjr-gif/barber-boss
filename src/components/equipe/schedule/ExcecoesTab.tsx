import { forwardRef } from "react";
import { CalendarClock } from "lucide-react";

const ExcecoesTab = forwardRef<HTMLDivElement>((_, ref) => {
  return (
    <div ref={ref} className="flex flex-col items-center justify-center py-12 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl gold-gradient flex items-center justify-center">
        <CalendarClock size={28} className="text-primary-foreground" />
      </div>
      <div>
        <h4 className="font-display text-base font-semibold mb-1">Exceções de Horário</h4>
        <p className="text-sm text-muted-foreground max-w-[280px]">
          Em breve você poderá definir horários especiais para dias específicos, como feriados ou eventos.
        </p>
      </div>
    </div>
  );
});

ExcecoesTab.displayName = "ExcecoesTab";

export default ExcecoesTab;
