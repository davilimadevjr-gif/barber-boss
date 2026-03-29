import { forwardRef } from "react";
import { CalendarOff, Palmtree } from "lucide-react";

const FolgasTab = forwardRef<HTMLDivElement>((_, ref) => {
  return (
    <div ref={ref} className="flex flex-col items-center justify-center py-12 text-center space-y-4">
      <div className="w-16 h-16 rounded-2xl gold-gradient flex items-center justify-center">
        <Palmtree size={28} className="text-primary-foreground" />
      </div>
      <div>
        <h4 className="font-display text-base font-semibold mb-1">Folgas & Férias</h4>
        <p className="text-sm text-muted-foreground max-w-[280px]">
          Em breve você poderá cadastrar folgas pontuais e períodos de férias para este profissional.
        </p>
      </div>
      <div className="glass-card p-4 w-full max-w-xs space-y-3">
        <div className="flex items-center gap-3 text-left">
          <CalendarOff size={16} className="text-muted-foreground shrink-0" />
          <div>
            <p className="text-xs font-medium">Próxima folga</p>
            <p className="text-xs text-muted-foreground">Nenhuma programada</p>
          </div>
        </div>
      </div>
    </div>
  );
});

FolgasTab.displayName = "FolgasTab";

export default FolgasTab;
