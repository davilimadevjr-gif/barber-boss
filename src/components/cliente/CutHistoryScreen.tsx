import { motion } from "framer-motion";
import { History, Calendar, Scissors, UserCheck } from "lucide-react";
import { useAsync } from "@/hooks/useAsync";
import { getClientCutHistory } from "@/services/appointmentService";
import { useAuth } from "@/contexts/AuthContext";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

const CutHistoryScreen = () => {
  const { user } = useAuth();
  
  const { data: history, isLoading } = useAsync(async () => {
    const { getMyClientId } = await import("@/services/appointmentService");
    const id = await getMyClientId();
    return id ? getClientCutHistory(id) : [];
  });

  if (isLoading) return <LoadingSpinner text="Carregando histórico..." />;

  const list = history || [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-5 pb-6">
      <div className="px-4 pt-6">
        <h1 className="font-display text-2xl font-bold">Meu Histórico</h1>
        <p className="text-sm text-muted-foreground">{list.length} cortes realizados</p>
      </div>

      {list.length === 0 ? (
        <div className="px-4">
          <EmptyState icon={History} title="Nenhum corte ainda" subtitle="Seu histórico aparecerá aqui" />
        </div>
      ) : (
        <div className="px-4 space-y-3">
          {list.map((item) => (
            <div key={item.id} className="glass-card p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-semibold">{item.serviceName}</span>
                <StatusBadge status={item.status as any} />
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Calendar size={14} />
                <span>{format(new Date(item.date + 'T12:00:00'), "dd 'de' MMMM, yyyy", { locale: ptBR })}</span>
              </div>

              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Scissors size={14} />
                <span>Profissional: {item.barberName}</span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-border/50">
                <span className="text-xs text-muted-foreground">Valor pago</span>
                <span className="font-bold text-primary">R$ {item.value.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default CutHistoryScreen;
