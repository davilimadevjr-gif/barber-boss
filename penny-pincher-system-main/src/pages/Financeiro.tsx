import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { startOfMonth, endOfMonth } from "date-fns";
import {
  DollarSign, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight,
  CreditCard, QrCode, Banknote, Plus, Pencil, Trash2, X
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import PeriodFilter from "@/components/shared/PeriodFilter";
import { CHART_TOOLTIP_STYLE, CHART_GRID_COLOR, CHART_AXIS_COLOR } from "@/constants/theme";
import type { DateRange, Expense } from "@/types";
import {
  allAppointments,
  initialExpenses,
  filterByRange,
  sumValues,
  buildCashFlow,
  paymentBreakdown,
} from "@/lib/mockFinanceData";

const TODAY = new Date(2026, 2, 25);

const iconMap: Record<string, React.ElementType> = { Receita: TrendingUp, Despesas: TrendingDown, Lucro: DollarSign };
const colorMap: Record<string, string> = { Receita: "text-success", Despesas: "text-destructive", Lucro: "text-primary" };
const bgMap: Record<string, string> = { Receita: "bg-success/10", Despesas: "bg-destructive/10", Lucro: "bg-primary/10" };
const methodIcons: Record<string, React.ElementType> = { PIX: QrCode, "Cartão Crédito": CreditCard, "Cartão Débito": CreditCard, Dinheiro: Banknote };

const categoryLabels: Record<string, string> = { fixa: "Fixa", variavel: "Variável" };

const emptyExpenseForm = { name: "", value: "", date: "", category: "fixa" as "fixa" | "variavel", description: "" };

const Financeiro = () => {
  const [period, setPeriod] = useState<DateRange>({
    from: startOfMonth(TODAY),
    to: endOfMonth(TODAY),
  });
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [expenseDialog, setExpenseDialog] = useState(false);
  const [editingExpense, setEditingExpense] = useState<string | null>(null);
  const [form, setForm] = useState(emptyExpenseForm);
  const [showExpenseList, setShowExpenseList] = useState(false);

  const filteredApts = useMemo(() => filterByRange(allAppointments, period), [period]);
  const filteredExpenses = useMemo(() => filterByRange(expenses, period), [expenses, period]);

  const totalRevenue = useMemo(() => sumValues(filteredApts), [filteredApts]);
  const totalExpenses = useMemo(() => sumValues(filteredExpenses), [filteredExpenses]);
  const totalProfit = totalRevenue - totalExpenses;

  const cashFlowData = useMemo(() => buildCashFlow(filteredApts, filteredExpenses, period), [filteredApts, filteredExpenses, period]);
  const paymentData = useMemo(() => paymentBreakdown(filteredApts), [filteredApts]);

  const stats = [
    { label: "Receita", value: `R$ ${totalRevenue.toLocaleString("pt-BR")}`, change: "+12%", up: true },
    { label: "Despesas", value: `R$ ${totalExpenses.toLocaleString("pt-BR")}`, change: "+3%", up: true },
    { label: "Lucro", value: `R$ ${totalProfit.toLocaleString("pt-BR")}`, change: totalProfit > 0 ? "+18%" : "-5%", up: totalProfit > 0 },
  ];

  const recentTransactions = useMemo(() => {
    const revenue = filteredApts.slice(-5).map((a) => ({
      desc: `${a.service} — ${a.client}`,
      value: a.value,
      type: "entrada" as const,
      method: a.paymentMethod,
      date: format(a.date, "dd MMM", { locale: ptBR }),
      sortDate: a.date,
    }));
    const expenseItems = filteredExpenses.slice(-5).map((e) => ({
      desc: e.name,
      value: e.value,
      type: "saida" as const,
      method: categoryLabels[e.category],
      date: format(e.date, "dd MMM", { locale: ptBR }),
      sortDate: e.date,
    }));
    return [...revenue, ...expenseItems].sort((a, b) => b.sortDate.getTime() - a.sortDate.getTime()).slice(0, 8);
  }, [filteredApts, filteredExpenses]);

  const openAddExpense = () => {
    setEditingExpense(null);
    setForm(emptyExpenseForm);
    setExpenseDialog(true);
  };

  const openEditExpense = (exp: Expense) => {
    setEditingExpense(exp.id);
    setForm({
      name: exp.name,
      value: String(exp.value),
      date: format(exp.date, "yyyy-MM-dd"),
      category: exp.category,
      description: exp.description,
    });
    setExpenseDialog(true);
  };

  const handleSaveExpense = () => {
    if (!form.name.trim() || !form.value || !form.date) {
      toast.error("Preencha nome, valor e data");
      return;
    }
    const expenseData: Expense = {
      id: editingExpense || String(Date.now()),
      name: form.name.trim(),
      value: Number(form.value),
      date: new Date(form.date + "T12:00:00"),
      category: form.category,
      description: form.description.trim(),
    };

    if (editingExpense) {
      setExpenses((prev) => prev.map((e) => (e.id === editingExpense ? expenseData : e)));
      toast.success("Despesa atualizada!");
    } else {
      setExpenses((prev) => [...prev, expenseData]);
      toast.success("Despesa cadastrada!");
    }
    setExpenseDialog(false);
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== id));
    toast.success("Despesa removida!");
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <PeriodFilter value={period} onChange={setPeriod} />
        <div className="flex gap-2">
          <button
            onClick={() => setShowExpenseList(!showExpenseList)}
            className="px-4 py-2.5 rounded-lg bg-secondary text-foreground font-medium text-sm hover:bg-secondary/80 transition-colors flex items-center gap-2"
          >
            {showExpenseList ? <X size={16} /> : <DollarSign size={16} />}
            {showExpenseList ? "Fechar" : "Despesas"}
          </button>
          <button
            onClick={openAddExpense}
            className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg gold-gradient text-primary-foreground font-medium text-sm hover:opacity-90 transition-opacity"
          >
            <Plus size={18} /> Adicionar Despesa
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {stats.map((s, i) => {
          const Icon = iconMap[s.label] || DollarSign;
          const color = colorMap[s.label] || "text-primary";
          const bg = bgMap[s.label] || "bg-primary/10";
          return (
            <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <div className={`p-1.5 sm:p-2 rounded-lg ${bg}`}>
                  <Icon size={18} className={color} />
                </div>
                <span className={`flex items-center gap-0.5 text-xs sm:text-sm ${s.up ? "text-success" : "text-destructive"}`}>
                  {s.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                  {s.change}
                </span>
              </div>
              <p className="text-lg sm:text-2xl font-bold font-display">{s.value}</p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">{s.label}</p>
            </motion.div>
          );
        })}
      </div>

      {showExpenseList && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display font-semibold text-sm sm:text-base">
              Despesas do Período ({filteredExpenses.length})
            </h3>
            <span className="text-sm font-semibold text-destructive">
              Total: R$ {totalExpenses.toLocaleString("pt-BR")}
            </span>
          </div>
          {filteredExpenses.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">Nenhuma despesa neste período</p>
          ) : (
            <div className="space-y-2 max-h-[320px] overflow-y-auto">
              {filteredExpenses
                .sort((a, b) => b.date.getTime() - a.date.getTime())
                .map((exp) => (
                  <div key={exp.id} className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 hover:bg-secondary/50 transition-colors">
                    <div className="p-1.5 rounded-lg bg-destructive/10">
                      <ArrowDownRight size={14} className="text-destructive" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium truncate">{exp.name}</p>
                        <span className={`text-xs px-1.5 py-0.5 rounded-full ${exp.category === "fixa" ? "bg-info/15 text-info" : "bg-warning/15 text-warning"}`}>
                          {categoryLabels[exp.category]}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {format(exp.date, "dd MMM yyyy", { locale: ptBR })}
                        {exp.description && ` • ${exp.description}`}
                      </p>
                    </div>
                    <span className="text-sm font-semibold text-destructive whitespace-nowrap">
                      -R$ {exp.value.toLocaleString("pt-BR")}
                    </span>
                    <div className="flex gap-1">
                      <button onClick={() => openEditExpense(exp)} className="p-1.5 rounded-md hover:bg-secondary transition-colors min-h-0 min-w-0">
                        <Pencil size={14} className="text-muted-foreground" />
                      </button>
                      <button onClick={() => handleDeleteExpense(exp.id)} className="p-1.5 rounded-md hover:bg-destructive/10 transition-colors min-h-0 min-w-0">
                        <Trash2 size={14} className="text-destructive" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="lg:col-span-2 glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4">Fluxo de Caixa</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={cashFlowData}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
              <XAxis dataKey="label" stroke={CHART_AXIS_COLOR} fontSize={10} interval="preserveStartEnd" />
              <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} />
              <Tooltip
                contentStyle={CHART_TOOLTIP_STYLE}
                formatter={(v: number, name: string) => [
                  `R$ ${v.toLocaleString("pt-BR")}`,
                  name === "receita" ? "Receita" : "Despesa",
                ]}
              />
              <Area type="monotone" dataKey="receita" stroke="hsl(40, 70%, 50%)" fill="hsl(40 70% 50% / 0.15)" strokeWidth={2} />
              <Area type="monotone" dataKey="despesa" stroke="hsl(0, 72%, 51%)" fill="hsl(0 72% 51% / 0.1)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4">Formas de Pagamento</h3>
          <div className="space-y-4">
            {paymentData.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Sem dados</p>
            ) : (
              paymentData.map((p) => {
                const Icon = methodIcons[p.method] || Banknote;
                return (
                  <div key={p.method}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div className="flex items-center gap-2 text-sm">
                        <Icon size={14} className="text-muted-foreground" />
                        {p.method}
                      </div>
                      <span className="text-sm font-medium">R$ {p.value.toLocaleString("pt-BR")}</span>
                    </div>
                    <div className="h-2 bg-secondary rounded-full overflow-hidden">
                      <div className="h-full gold-gradient rounded-full transition-all" style={{ width: `${p.pct}%` }} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-4 sm:p-5">
        <h3 className="font-display font-semibold mb-4">Últimas Movimentações</h3>
        <div className="space-y-2 sm:space-y-3">
          {recentTransactions.map((t, i) => (
            <div key={i} className="flex items-center gap-3 sm:gap-4 p-2.5 sm:p-3 rounded-lg hover:bg-secondary/30 transition-colors">
              <div className={`p-1.5 sm:p-2 rounded-lg ${t.type === "entrada" ? "bg-success/10" : "bg-destructive/10"}`}>
                {t.type === "entrada" ? <ArrowUpRight size={14} className="text-success" /> : <ArrowDownRight size={14} className="text-destructive" />}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-medium truncate">{t.desc}</p>
                <p className="text-xs text-muted-foreground">{t.method} • {t.date}</p>
              </div>
              <span className={`text-xs sm:text-sm font-semibold whitespace-nowrap ${t.type === "entrada" ? "text-success" : "text-destructive"}`}>
                {t.type === "entrada" ? "+" : "-"}R$ {t.value.toLocaleString("pt-BR")}
              </span>
            </div>
          ))}
        </div>
      </motion.div>

      <Dialog open={expenseDialog} onOpenChange={setExpenseDialog}>
        <DialogContent className="bg-card border-border max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display">
              {editingExpense ? "Editar Despesa" : "Nova Despesa"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 mt-2">
            <div>
              <label className="block text-sm font-medium mb-1.5">Nome da despesa</label>
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm"
                placeholder="Ex: Aluguel, Energia, Produtos"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium mb-1.5">Valor (R$)</label>
                <input
                  type="number"
                  value={form.value}
                  onChange={(e) => setForm({ ...form, value: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm"
                  placeholder="0,00"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">Data</label>
                <input
                  type="date"
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Categoria</label>
              <div className="flex gap-2">
                {(["fixa", "variavel"] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setForm({ ...form, category: cat })}
                    className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all min-h-0 ${
                      form.category === cat
                        ? "gold-gradient text-primary-foreground"
                        : "bg-secondary text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {categoryLabels[cat]}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1.5">Descrição (opcional)</label>
              <input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg bg-secondary border border-border focus:border-primary outline-none text-sm"
                placeholder="Detalhes da despesa..."
              />
            </div>
            <button
              onClick={handleSaveExpense}
              className="w-full py-3 rounded-lg gold-gradient text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
            >
              {editingExpense ? "Salvar Alterações" : "Adicionar Despesa"}
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Financeiro;
