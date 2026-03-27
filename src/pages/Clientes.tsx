import { useState } from "react";
import { motion } from "framer-motion";
import { Search, UserCheck, AlertTriangle, Gift, MessageSquare } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { useAsync } from "@/hooks/useAsync";
import { getClients, sendMessage } from "@/services/clientService";
import LoadingSpinner from "@/components/shared/LoadingSpinner";
import ErrorState from "@/components/shared/ErrorState";
import type { Client } from "@/types";

const riskColors: Record<string, string> = {
  green: "bg-success",
  yellow: "bg-warning",
  red: "bg-destructive",
};

const tabs = [
  { id: "todos", label: "Todos", icon: UserCheck },
  { id: "risco", label: "Em Risco", icon: AlertTriangle },
  { id: "aniversariantes", label: "Aniversário", icon: Gift },
];

const Clientes = () => {
  const { data: clients, isLoading, error, refetch } = useAsync(getClients);
  const [activeTab, setActiveTab] = useState("todos");
  const [search, setSearch] = useState("");
  const [messageDialog, setMessageDialog] = useState<Client | null>(null);
  const [message, setMessage] = useState("");

  const list = clients || [];

  const filtered = list.filter(c => {
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search);
    if (activeTab === "risco") return matchSearch && (c.risk === "red" || c.risk === "yellow");
    if (activeTab === "aniversariantes") return matchSearch && c.birthday.includes("Mar");
    return matchSearch;
  });

  const tabCounts = {
    todos: list.length,
    risco: list.filter(c => c.risk === "red" || c.risk === "yellow").length,
    aniversariantes: list.filter(c => c.birthday.includes("Mar")).length,
  };

  const handleSendMessage = async () => {
    if (!message.trim()) { toast.error("Digite uma mensagem"); return; }
    if (!messageDialog) return;
    try {
      await sendMessage(messageDialog.id, message);
      toast.success(`Mensagem enviada para ${messageDialog.name}!`);
      setMessageDialog(null);
      setMessage("");
    } catch {
      toast.error("Erro ao enviar mensagem");
    }
  };

  if (isLoading) return <LoadingSpinner text="Carregando clientes..." />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input value={search} onChange={e => setSearch(e.target.value)} aria-label="Buscar cliente" className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all text-foreground text-sm" placeholder="Buscar cliente..." />
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
              activeTab === tab.id
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon size={14} />
            {tab.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.id ? "bg-primary-foreground/20" : "bg-muted"}`}>
              {tabCounts[tab.id as keyof typeof tabCounts]}
            </span>
          </button>
        ))}
      </div>

      {/* Mobile: Card view */}
      <div className="block sm:hidden space-y-3">
        {filtered.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="glass-card p-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">{c.initials}</div>
                <div>
                  <p className="font-medium text-sm">{c.name}</p>
                  <p className="text-xs text-muted-foreground">{c.phone}</p>
                </div>
              </div>
              <div className={`w-3 h-3 rounded-full ${riskColors[c.risk]}`} role="img" aria-label={`Risco: ${c.risk === 'green' ? 'baixo' : c.risk === 'yellow' ? 'médio' : 'alto'}`} />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Última: {c.lastVisit}</span>
              <span>{c.visits} visitas • R$ {c.totalSpent.toLocaleString("pt-BR")}</span>
            </div>
            <button onClick={() => { setMessageDialog(c); setMessage(""); }} className="mt-3 w-full py-2 rounded-lg bg-secondary text-sm font-medium hover:bg-secondary/80 transition-colors flex items-center justify-center gap-2">
              <MessageSquare size={14} /> Enviar mensagem
            </button>
          </motion.div>
        ))}
      </div>

      {/* Desktop: Table */}
      <div className="hidden sm:block glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">Cliente</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase hidden md:table-cell">Telefone</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Última Visita</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Visitas</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase hidden lg:table-cell">Total</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-muted-foreground uppercase">Risco</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-xs font-medium">{c.initials}</div>
                      <span className="font-medium text-sm">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden md:table-cell">{c.phone}</td>
                  <td className="px-4 py-3 text-sm text-muted-foreground hidden lg:table-cell">{c.lastVisit}</td>
                  <td className="px-4 py-3 text-sm hidden lg:table-cell">{c.visits}</td>
                  <td className="px-4 py-3 text-sm font-medium hidden lg:table-cell">R$ {c.totalSpent.toLocaleString("pt-BR")}</td>
                  <td className="px-4 py-3">
                    <div className={`w-3 h-3 rounded-full ${riskColors[c.risk]}`} role="img" aria-label={`Risco: ${c.risk === 'green' ? 'baixo' : c.risk === 'yellow' ? 'médio' : 'alto'}`} />
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => { setMessageDialog(c); setMessage(""); }} aria-label={`Enviar mensagem para ${c.name}`} className="p-1.5 rounded-md hover:bg-secondary transition-colors min-h-0 min-w-0">
                      <MessageSquare size={16} className="text-muted-foreground" />
                    </button>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="glass-card p-8 text-center text-muted-foreground">Nenhum cliente encontrado</div>
      )}

      <Dialog open={!!messageDialog} onOpenChange={() => setMessageDialog(null)}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">Enviar mensagem</DialogTitle>
          </DialogHeader>
          {messageDialog && (
            <div className="space-y-4 mt-2">
              <div className="flex items-center gap-3 p-3 rounded-lg bg-secondary">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-sm font-medium">{messageDialog.initials}</div>
                <div>
                  <p className="font-medium text-sm">{messageDialog.name}</p>
                  <p className="text-xs text-muted-foreground">{messageDialog.phone}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {["Olá! Sentimos sua falta 😊", "Seu próximo corte tem desconto!", "Feliz aniversário! 🎂"].map(t => (
                  <button key={t} onClick={() => setMessage(t)} className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary hover:bg-primary/20 transition-colors min-h-0 min-w-0">
                    {t}
                  </button>
                ))}
              </div>
              <textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                rows={3}
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm resize-none"
                placeholder="Digite sua mensagem..."
              />
              <button onClick={handleSendMessage} className="w-full py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity">
                Enviar via WhatsApp
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Clientes;
