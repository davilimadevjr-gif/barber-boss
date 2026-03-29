import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { toast } from "sonner";

const todayAppointments = [
  { time: "09:00", client: "Carlos Silva", service: "Corte + Barba", barber: "Rafael", status: "concluído" },
  { time: "09:45", client: "Marcos Oliveira", service: "Corte Degradê", barber: "Lucas", status: "concluído" },
  { time: "10:30", client: "Pedro Santos", service: "Barba", barber: "Rafael", status: "em andamento" },
  { time: "11:00", client: "André Costa", service: "Corte Social", barber: "Lucas", status: "aguardando" },
  { time: "11:30", client: "Bruno Ferreira", service: "Corte + Barba", barber: "Rafael", status: "aguardando" },
  { time: "14:00", client: "Diego Lima", service: "Platinado", barber: "Lucas", status: "aguardando" },
];

const statusColors: Record<string, string> = {
  "concluído": "bg-success/20 text-success",
  "em andamento": "bg-primary/20 text-primary",
  "aguardando": "bg-muted text-muted-foreground",
};

const TodayAppointments = () => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.85 }} className="glass-card p-4 sm:p-5">
    <div className="flex items-center justify-between mb-4">
      <h3 className="font-display font-semibold text-sm sm:text-base">Agendamentos de Hoje</h3>
      <span className="text-xs text-muted-foreground flex items-center gap-1">
        <Clock size={12} /> 25 de março
      </span>
    </div>
    <div className="space-y-2 max-h-[220px] overflow-y-auto">
      {todayAppointments.map((apt) => (
        <div key={apt.time + apt.client} onClick={() => toast.info(`${apt.client} — ${apt.service} com ${apt.barber} às ${apt.time}`)}
          className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-secondary/50 transition-colors cursor-pointer">
          <span className="text-xs font-mono text-muted-foreground w-10">{apt.time}</span>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium truncate">{apt.client}</p>
            <p className="text-xs text-muted-foreground">{apt.service} • {apt.barber}</p>
          </div>
          <span className={`text-xs px-2 py-1 rounded-full ${statusColors[apt.status]}`}>{apt.status}</span>
        </div>
      ))}
    </div>
  </motion.div>
);

export default TodayAppointments;
