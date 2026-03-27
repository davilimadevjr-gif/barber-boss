import { motion } from "framer-motion";
import { Brain, AlertTriangle, Gift, ChevronRight } from "lucide-react";

interface Insight {
  icon: React.ElementType;
  color: string;
  bg: string;
  borderColor: string;
  title: string;
  description: string;
  action: string;
  onAction: () => void;
}

interface BossInsightsProps {
  riskCount: number;
  birthdayCount: number;
  onShowRisk: () => void;
  onShowBirthday: () => void;
}

const BossInsights = ({ riskCount, birthdayCount, onShowRisk, onShowBirthday }: BossInsightsProps) => {
  const insights: Insight[] = [
    {
      icon: AlertTriangle,
      color: "text-warning",
      bg: "bg-warning/10",
      borderColor: "border-l-warning",
      title: "Clientes em risco",
      description: `${riskCount} clientes que vinham todo mês não aparecem há mais de 28 dias.`,
      action: "Ver clientes",
      onAction: onShowRisk,
    },
    {
      icon: Gift,
      color: "text-info",
      bg: "bg-info/10",
      borderColor: "border-l-info",
      title: "Aniversariantes amanhã",
      description: `${birthdayCount} clientes fazem aniversário amanhã. Envie uma mensagem especial!`,
      action: "Ver aniversariantes",
      onAction: onShowBirthday,
    },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
      <div className="flex items-center gap-2 mb-4">
        <Brain size={20} className="text-primary" />
        <h2 className="font-display text-lg font-semibold">Boss AI — Insights</h2>
        <span className="text-xs bg-primary/20 text-primary px-2 py-0.5 rounded-full ml-2">{insights.length} novos</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
        {insights.map((insight, i) => (
          <motion.div key={insight.title} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 + i * 0.1 }}
            className={`glass-card p-4 sm:p-5 border-l-4 ${insight.borderColor}`}>
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${insight.bg} shrink-0`}>
                <insight.icon size={18} className={insight.color} />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-sm mb-1">{insight.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                <button onClick={insight.onAction} className="text-sm font-medium text-primary hover:underline flex items-center gap-1 min-h-0 min-w-0">
                  {insight.action} <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default BossInsights;
