import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  CheckCircle2, Circle, Scissors, Users, Calendar, Settings,
  Brain, Trophy, Gift, ArrowRight, Sparkles, Star, Zap, ChevronRight
} from "lucide-react";
import { Progress } from "@/components/ui/progress";
import logo from "@/assets/barberboss-logo.png";

interface Mission {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  reward: string;
  completed: boolean;
  category: "essencial" | "bonus";
}

const initialMissions: Mission[] = [
  {
    id: "profile",
    title: "Configure sua barbearia",
    description: "Adicione nome, logo e endereço do seu estabelecimento",
    icon: Settings,
    reward: "+2 dias de trial",
    completed: false,
    category: "essencial",
  },
  {
    id: "service",
    title: "Cadastre seu primeiro serviço",
    description: "Adicione pelo menos um serviço com preço e duração",
    icon: Scissors,
    reward: "+7 dias de trial",
    completed: false,
    category: "essencial",
  },
  {
    id: "team",
    title: "Adicione um profissional",
    description: "Cadastre ao menos um barbeiro na sua equipe",
    icon: Users,
    reward: "+3 dias de trial",
    completed: false,
    category: "essencial",
  },
  {
    id: "schedule",
    title: "Configure os horários",
    description: "Defina os horários de funcionamento da barbearia",
    icon: Calendar,
    reward: "+2 dias de trial",
    completed: false,
    category: "essencial",
  },
  {
    id: "ai",
    title: "Ative o Boss AI",
    description: "Habilite os insights inteligentes para seu negócio",
    icon: Brain,
    reward: "Insight imediato!",
    completed: false,
    category: "bonus",
  },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const [missions, setMissions] = useState(initialMissions);
  const [showInsight, setShowInsight] = useState(false);
  const [celebrateId, setCelebrateId] = useState<string | null>(null);

  const completedCount = missions.filter((m) => m.completed).length;
  const totalCount = missions.length;
  const progressPercent = Math.round((completedCount / totalCount) * 100);
  const trialDays = 14 + (missions.find(m => m.id === "profile")?.completed ? 2 : 0)
    + (missions.find(m => m.id === "service")?.completed ? 7 : 0)
    + (missions.find(m => m.id === "team")?.completed ? 3 : 0)
    + (missions.find(m => m.id === "schedule")?.completed ? 2 : 0);

  const toggleMission = (id: string) => {
    setMissions((prev) =>
      prev.map((m) => (m.id === id ? { ...m, completed: !m.completed } : m))
    );
    setCelebrateId(id);
    setTimeout(() => setCelebrateId(null), 1500);

    if (id === "ai") {
      setShowInsight(true);
    }
  };

  const allEssentialDone = missions.filter(m => m.category === "essencial").every(m => m.completed);

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-[380px] relative overflow-hidden bg-card border-r border-border">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-primary blur-[100px]" />
          <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-primary blur-[80px]" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-8 h-full">
          <div>
            <div className="flex items-center gap-3 mb-12">
              <img src={logo} alt="BarberBoss" className="w-10 h-10" />
              <span className="font-display text-xl font-bold gold-text">BarberBoss</span>
            </div>
            <h2 className="font-display text-3xl font-bold mb-4">
              Bem-vindo ao <span className="gold-text">BarberBoss</span>
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Complete as missões para configurar sua barbearia e ganhar dias extras de trial gratuito.
            </p>
          </div>

          {/* Trial counter */}
          <motion.div
            className="glass-card p-6"
            animate={{ scale: [1, 1.02, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <div className="flex items-center gap-3 mb-3">
              <Gift className="text-primary" size={24} />
              <span className="text-sm font-medium text-muted-foreground">Seu Trial</span>
            </div>
            <div className="flex items-baseline gap-2">
              <span className="font-display text-4xl font-bold gold-text">{trialDays}</span>
              <span className="text-muted-foreground">dias grátis</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              Complete missões para ganhar mais dias!
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
          {/* Mobile header */}
          <div className="flex items-center gap-3 mb-6 lg:hidden">
            <img src={logo} alt="BarberBoss" className="w-8 h-8" />
            <span className="font-display text-lg font-bold gold-text">BarberBoss</span>
          </div>

          {/* Progress section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-6 mb-6"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-lg font-semibold">Setup da Barbearia</h3>
                <p className="text-sm text-muted-foreground">
                  {completedCount} de {totalCount} missões completas
                </p>
              </div>
              <div className="flex items-center gap-2 bg-primary/10 px-3 py-1.5 rounded-full">
                <Trophy size={16} className="text-primary" />
                <span className="text-sm font-semibold text-primary">{progressPercent}%</span>
              </div>
            </div>
            <Progress value={progressPercent} className="h-3 bg-secondary" />
            <div className="flex justify-between mt-2">
              <span className="text-xs text-muted-foreground">Iniciante</span>
              <span className="text-xs text-muted-foreground">Boss Completo 🏆</span>
            </div>
          </motion.div>

          {/* Mobile trial */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-4 mb-6 flex items-center justify-between lg:hidden"
          >
            <div className="flex items-center gap-3">
              <Gift className="text-primary" size={20} />
              <div>
                <span className="text-sm font-medium">Trial gratuito</span>
                <p className="text-xs text-muted-foreground">Complete missões para estender</p>
              </div>
            </div>
            <span className="font-display text-2xl font-bold gold-text">{trialDays}d</span>
          </motion.div>

          {/* Missions - Essential */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Zap size={18} className="text-primary" />
              <h3 className="font-display text-lg font-semibold">Missões Essenciais</h3>
            </div>
            <div className="space-y-3">
              {missions
                .filter((m) => m.category === "essencial")
                .map((mission, i) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    index={i}
                    onToggle={toggleMission}
                    isCelebrating={celebrateId === mission.id}
                  />
                ))}
            </div>
          </div>

          {/* Missions - Bonus */}
          <div className="mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Star size={18} className="text-primary" />
              <h3 className="font-display text-lg font-semibold">Missões Bônus</h3>
            </div>
            <div className="space-y-3">
              {missions
                .filter((m) => m.category === "bonus")
                .map((mission, i) => (
                  <MissionCard
                    key={mission.id}
                    mission={mission}
                    index={i + 4}
                    onToggle={toggleMission}
                    isCelebrating={celebrateId === mission.id}
                  />
                ))}
            </div>
          </div>

          {/* AI Insight Preview */}
          <AnimatePresence>
            {showInsight && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="glass-card p-6 mb-6 border-l-4 border-l-primary"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles size={18} className="text-primary" />
                  <span className="text-sm font-semibold text-primary">Primeiro Insight do Boss AI</span>
                </div>
                <p className="text-sm text-foreground/90 leading-relaxed">
                  🎯 <strong>Dica:</strong> Barbearias que cadastram todos os serviços na primeira semana 
                  têm <span className="text-primary font-semibold">73% mais agendamentos</span> no 
                  primeiro mês. Complete suas missões para ativar mais insights personalizados!
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="flex flex-col sm:flex-row gap-3"
          >
            <button
              onClick={() => navigate("/dashboard")}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-lg font-semibold text-sm transition-all ${
                allEssentialDone
                  ? "gold-gradient text-primary-foreground hover:opacity-90"
                  : "bg-secondary text-muted-foreground"
              }`}
            >
              {allEssentialDone ? "Ir para o Dashboard" : "Pular por agora"}
              <ArrowRight size={18} />
            </button>
          </motion.div>
          {!allEssentialDone && (
            <p className="text-xs text-center text-muted-foreground mt-3">
              Complete as missões essenciais para desbloquear o acesso completo
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

const MissionCard = ({
  mission,
  index,
  onToggle,
  isCelebrating,
}: {
  mission: Mission;
  index: number;
  onToggle: (id: string) => void;
  isCelebrating: boolean;
}) => {
  const Icon = mission.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.1 }}
      onClick={() => onToggle(mission.id)}
      className={`glass-card p-4 cursor-pointer transition-all duration-300 hover:border-primary/40 ${
        mission.completed ? "border-primary/30 bg-primary/5" : ""
      } ${isCelebrating ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : ""}`}
    >
      <div className="flex items-center gap-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
          mission.completed ? "gold-gradient" : "bg-secondary"
        }`}>
          <Icon size={20} className={mission.completed ? "text-primary-foreground" : "text-muted-foreground"} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h4 className={`text-sm font-medium ${mission.completed ? "line-through text-muted-foreground" : ""}`}>
              {mission.title}
            </h4>
            {isCelebrating && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: [0, 1.3, 1] }}
                className="text-lg"
              >
                🎉
              </motion.span>
            )}
          </div>
          <p className="text-xs text-muted-foreground truncate">{mission.description}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
            mission.completed
              ? "bg-success/20 text-success"
              : "bg-primary/10 text-primary"
          }`}>
            {mission.completed ? "Feito!" : mission.reward}
          </span>
          {mission.completed ? (
            <CheckCircle2 size={22} className="text-primary shrink-0" />
          ) : (
            <Circle size={22} className="text-muted-foreground/40 shrink-0" />
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Onboarding;
