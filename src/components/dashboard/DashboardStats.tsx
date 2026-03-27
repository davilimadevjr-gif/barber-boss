import { motion } from "framer-motion";
import { DollarSign, Calendar, Users, TrendingUp, ArrowUpRight, ArrowDownRight } from "lucide-react";

interface DashboardStatsProps {
  appointmentCount: number;
  revenue: number;
}

const DashboardStats = ({ appointmentCount, revenue }: DashboardStatsProps) => {
  const ticketMedio = appointmentCount > 0 ? Math.round(revenue / appointmentCount) : 0;

  const stats = [
    { label: "Faturamento", value: `R$ ${revenue.toLocaleString("pt-BR")}`, change: "+12%", up: true, icon: DollarSign },
    { label: "Agendamentos", value: String(appointmentCount), change: "+8%", up: true, icon: Calendar },
    { label: "Clientes Ativos", value: "189", change: "+5%", up: true, icon: Users },
    { label: "Ticket Médio", value: `R$ ${ticketMedio}`, change: ticketMedio > 60 ? "+3%" : "-2%", up: ticketMedio > 60, icon: TrendingUp },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {stats.map((stat, i) => (
        <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
          <div className="flex items-center justify-between mb-2 sm:mb-3">
            <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10">
              <stat.icon size={18} className="text-primary sm:w-5 sm:h-5" />
            </div>
            <span className={`flex items-center gap-0.5 text-xs sm:text-sm font-medium ${stat.up ? "text-success" : "text-destructive"}`}>
              {stat.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {stat.change}
            </span>
          </div>
          <p className="text-lg sm:text-2xl font-bold font-display">{stat.value}</p>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 sm:mt-1 truncate">{stat.label}</p>
        </motion.div>
      ))}
    </div>
  );
};

export default DashboardStats;
