import { motion } from "framer-motion";
import { AlertTriangle, Gift } from "lucide-react";
import { toast } from "sonner";

const riskClients = [
  { name: "João Silva", lastVisit: "28 dias", service: "Corte + Barba", phone: "(11) 99888-7777" },
  { name: "Marcos Pereira", lastVisit: "32 dias", service: "Degradê", phone: "(11) 99777-6666" },
  { name: "Fernando Alves", lastVisit: "35 dias", service: "Barba", phone: "(11) 99666-5555" },
  { name: "Ricardo Souza", lastVisit: "30 dias", service: "Corte Social", phone: "(11) 99555-4444" },
  { name: "Gustavo Lima", lastVisit: "29 dias", service: "Corte + Barba", phone: "(11) 99444-3333" },
];

const birthdayClients = [
  { name: "Carlos Mendes", age: 32, service: "Corte + Barba", phone: "(11) 99111-2222" },
  { name: "Paulo Andrade", age: 28, service: "Degradê", phone: "(11) 99222-3333" },
  { name: "Thiago Ribeiro", age: 45, service: "Platinado", phone: "(11) 99333-4444" },
];

const sendReactivation = (name: string) => {
  toast.success(`Mensagem de reativação enviada para ${name}!`);
};

const sendBirthdayMsg = (name: string) => {
  toast.success(`Parabéns enviado para ${name}! 🎂`);
};

interface RiskDialogProps {
  open: boolean;
  onClose: () => void;
}

export const RiskClientsDialog = ({ open, onClose }: RiskDialogProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()}
        className="bg-card border border-border rounded-xl p-5 sm:p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg flex items-center gap-2">
            <AlertTriangle size={20} className="text-warning" /> Clientes em Risco
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground min-h-0 min-w-0 p-1">✕</button>
        </div>
        <div className="space-y-3">
          {riskClients.map(c => (
            <div key={c.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
              <div>
                <p className="text-sm font-medium">{c.name}</p>
                <p className="text-xs text-muted-foreground">Último: {c.lastVisit} • {c.service}</p>
                <p className="text-xs text-muted-foreground">{c.phone}</p>
              </div>
              <button onClick={() => sendReactivation(c.name)}
                className="px-3 py-1.5 rounded-lg bg-warning/20 text-warning text-xs font-medium hover:bg-warning/30 transition-colors min-h-0 min-w-0">
                Reativar
              </button>
            </div>
          ))}
          <button onClick={() => { riskClients.forEach(c => sendReactivation(c.name)); onClose(); }}
            className="w-full py-2.5 rounded-lg gold-gradient text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity mt-2">
            Enviar para todos ({riskClients.length})
          </button>
        </div>
      </motion.div>
    </div>
  );
};

interface BirthdayDialogProps {
  open: boolean;
  onClose: () => void;
}

export const BirthdayClientsDialog = ({ open, onClose }: BirthdayDialogProps) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} onClick={e => e.stopPropagation()}
        className="bg-card border border-border rounded-xl p-5 sm:p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-semibold text-lg flex items-center gap-2">
            <Gift size={20} className="text-info" /> Aniversariantes de Amanhã
          </h3>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground min-h-0 min-w-0 p-1">✕</button>
        </div>
        <div className="space-y-3">
          {birthdayClients.map(c => (
            <div key={c.name} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
              <div>
                <p className="text-sm font-medium">{c.name} <span className="text-xs text-muted-foreground">({c.age} anos)</span></p>
                <p className="text-xs text-muted-foreground">Serviço favorito: {c.service}</p>
                <p className="text-xs text-muted-foreground">{c.phone}</p>
              </div>
              <button onClick={() => sendBirthdayMsg(c.name)}
                className="px-3 py-1.5 rounded-lg bg-info/20 text-info text-xs font-medium hover:bg-info/30 transition-colors min-h-0 min-w-0">
                🎂 Enviar
              </button>
            </div>
          ))}
          <button onClick={() => { birthdayClients.forEach(c => sendBirthdayMsg(c.name)); onClose(); }}
            className="w-full py-2.5 rounded-lg gold-gradient text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity mt-2">
            Enviar para todos ({birthdayClients.length})
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export const RISK_CLIENTS_COUNT = riskClients.length;
export const BIRTHDAY_CLIENTS_COUNT = birthdayClients.length;
