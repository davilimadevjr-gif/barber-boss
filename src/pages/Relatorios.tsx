import { useState, useMemo } from "react";
import { startOfMonth, endOfMonth, format, differenceInDays, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, isWithinInterval, startOfDay, endOfDay, startOfWeek, endOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, AreaChart, Area
} from "recharts";
import { ShoppingBag, Package, DollarSign, TrendingUp } from "lucide-react";
import { CHART_TOOLTIP_STYLE, CHART_GRID_COLOR, CHART_AXIS_COLOR } from "@/constants/theme";
import PeriodFilter from "@/components/shared/PeriodFilter";
import type { DateRange } from "@/types";
import { useAsync } from "@/hooks/useAsync";
import { getOrders } from "@/services/orderService";
import { getProducts } from "@/services/productService";

const TODAY = new Date();

function filterByRange<T extends { date: Date }>(data: T[], range: DateRange): T[] {
  return data.filter((d) => isWithinInterval(d.date, { start: startOfDay(range.from), end: endOfDay(range.to) }));
}

function buildTrendLabels(range: DateRange) {
  const days = differenceInDays(range.to, range.from);
  if (days <= 1) return [{ label: format(range.from, "dd MMM", { locale: ptBR }), from: startOfDay(range.from), to: endOfDay(range.to) }];
  if (days <= 14) return eachDayOfInterval({ start: range.from, end: range.to }).map((d) => ({ label: format(d, "dd/MM"), from: startOfDay(d), to: endOfDay(d) }));
  if (days <= 90) return eachWeekOfInterval({ start: range.from, end: range.to }, { weekStartsOn: 1 }).map((w, i) => ({ label: `Sem ${i + 1}`, from: startOfWeek(w, { weekStartsOn: 1 }), to: endOfWeek(w, { weekStartsOn: 1 }) }));
  return eachMonthOfInterval({ start: range.from, end: range.to }).map((m) => ({ label: format(m, "MMM", { locale: ptBR }), from: startOfDay(m), to: endOfDay(endOfMonth(m)) }));
}

const Relatorios = () => {
  const [period, setPeriod] = useState<DateRange>({ from: startOfMonth(TODAY), to: endOfMonth(TODAY) });

  const { data: apiOrders } = useAsync(getOrders);
  const { data: apiProducts } = useAsync(getProducts);

  const allProductOrders = useMemo(() => {
    if (!apiOrders || !apiProducts) return [];
    
    const prodMap = new Map(apiProducts.map(p => [p.id, p]));
    const data: { date: Date; product: string; category: string; quantity: number; revenue: number; status: string }[] = [];

    apiOrders.forEach(order => {
      const orderDate = new Date(order.createdAt);
      order.items?.forEach(item => {
        const prod = prodMap.get(item.productId);
        data.push({
          date: orderDate,
          product: prod?.name || 'Desconhecido',
          category: prod?.category || 'Outros',
          quantity: item.quantity,
          revenue: item.priceAtTime * item.quantity,
          status: order.status
        });
      });
    });
    return data;
  }, [apiOrders, apiProducts]);

  const filtered = useMemo(() => filterByRange(allProductOrders, period), [period, allProductOrders]);

  const totalRevenue = filtered.reduce((s, o) => s + o.revenue, 0);
  const totalOrders = apiOrders ? apiOrders.filter(o => {
      const orderDate = new Date(o.createdAt);
      return isWithinInterval(orderDate, { start: startOfDay(period.from), end: endOfDay(period.to) });
    }).length : 0;
  
  const totalSold = filtered.reduce((s, o) => s + o.quantity, 0);

  const topProducts = useMemo(() => {
    const map = new Map<string, { vendas: number; receita: number }>();
    filtered.forEach((o) => { const cur = map.get(o.product) || { vendas: 0, receita: 0 }; map.set(o.product, { vendas: cur.vendas + o.quantity, receita: cur.receita + o.revenue }); });
    return Array.from(map.entries()).map(([name, v]) => ({ name, ...v })).sort((a, b) => b.vendas - a.vendas).slice(0, 5);
  }, [filtered]);

  const ordersByStatus = useMemo(() => {
    const map: Record<string, number> = {};
    if (apiOrders) {
      apiOrders.filter(o => isWithinInterval(new Date(o.createdAt), { start: startOfDay(period.from), end: endOfDay(period.to) }))
        .forEach(o => { map[o.status] = (map[o.status] || 0) + 1; });
    }
    const colors: Record<string, string> = { delivered: "hsl(142, 71%, 45%)", paid: "hsl(40, 70%, 50%)", ready: "hsl(210, 100%, 52%)", cancelled: "hsl(0, 72%, 51%)", awaiting_payment: "hsl(35, 90%, 65%)" };
    const labels: Record<string, string> = { delivered: "Entregues", paid: "Pagos", ready: "Prontos", cancelled: "Cancelados", awaiting_payment: "Aguardando Paganento" };
    return Object.entries(map).map(([status, value]) => ({ name: labels[status] || status, value, color: colors[status] || "hsl(0, 0%, 60%)" }));
  }, [apiOrders, period]);

  const categoryRevenue = useMemo(() => {
    const map = new Map<string, number>();
    filtered.forEach((o) => { map.set(o.category, (map.get(o.category) || 0) + o.revenue); });
    return Array.from(map.entries()).map(([name, valor]) => ({ name, valor })).sort((a, b) => b.valor - a.valor);
  }, [filtered]);

  const trend = useMemo(() => {
    const buckets = buildTrendLabels(period);
    return buckets.map((b) => {
      const inB = filtered.filter((o) => isWithinInterval(o.date, { start: b.from, end: b.to }));
      const orderCountInB = apiOrders ? apiOrders.filter((o) => isWithinInterval(new Date(o.createdAt), { start: b.from, end: b.to })).length : 0;
      return { label: b.label, pedidos: orderCountInB, receita: inB.reduce((s, o) => s + o.revenue, 0) };
    });
  }, [filtered, period, apiOrders]);

  const Empty = () => <p className="text-sm text-muted-foreground text-center py-10">Sem vendas no período</p>;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h2 className="font-display font-bold text-base sm:text-lg">Relatórios E-commerce</h2>
        <div className="flex items-center gap-2 flex-wrap">
          <PeriodFilter value={period} onChange={setPeriod} />
          <span className="text-xs text-muted-foreground hidden sm:inline">{totalOrders} pedidos · R$ {totalRevenue.toLocaleString("pt-BR")}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[
          { label: "Produtos Vendidos", value: totalSold.toString(), icon: Package },
          { label: "Total Pedidos", value: totalOrders.toString(), icon: ShoppingBag },
          { label: "Receita Total", value: `R$ ${totalRevenue.toLocaleString("pt-BR")}`, icon: DollarSign },
          { label: "Ticket Médio", value: totalOrders > 0 ? `R$ ${Math.round(totalRevenue / totalOrders)}` : "R$ 0", icon: TrendingUp },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="stat-card">
            <div className="p-1.5 sm:p-2 rounded-lg bg-primary/10 w-fit mb-2 sm:mb-3">
              <s.icon size={18} className="text-primary" />
            </div>
            <p className="text-lg sm:text-xl font-bold font-display truncate">{s.value}</p>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5 truncate">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Top products */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Produtos Mais Vendidos</h3>
          {topProducts.length > 0 ? (
            <div className="space-y-3">
              {topProducts.map((p, i) => {
                const maxV = topProducts[0].vendas;
                const pct = maxV > 0 ? (p.vendas / maxV) * 100 : 0;
                return (
                  <div key={p.name} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="text-xs font-bold text-primary w-5">{i + 1}.</span>
                        <span className="truncate">{p.name}</span>
                      </span>
                      <span className="text-muted-foreground text-xs shrink-0 ml-2">{p.vendas} un · R$ {p.receita.toLocaleString("pt-BR")}</span>
                    </div>
                    <div className="h-2 rounded-full bg-secondary overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ delay: 0.4 + i * 0.05, duration: 0.5 }} className="h-full rounded-full bg-primary" />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : <Empty />}
        </motion.div>

        {/* Orders by status */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Pedidos por Status</h3>
          {ordersByStatus.length > 0 ? (
            <div className="flex flex-col items-center">
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie data={ordersByStatus} cx="50%" cy="50%" innerRadius={40} outerRadius={75} dataKey="value" paddingAngle={3} label={false}>
                    {ordersByStatus.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
                {ordersByStatus.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                    {entry.name} ({entry.value})
                  </div>
                ))}
              </div>
            </div>
          ) : <Empty />}
        </motion.div>

        {/* Revenue by category */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Receita por Categoria</h3>
          {categoryRevenue.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={categoryRevenue}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                <XAxis dataKey="name" stroke={CHART_AXIS_COLOR} fontSize={10} />
                <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} tickFormatter={(v) => `R$${v / 1000}k`} />
                <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(value: number) => [`R$ ${value.toLocaleString("pt-BR")}`, "Receita"]} />
                <Bar dataKey="valor" fill="hsl(40, 70%, 50%)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : <Empty />}
        </motion.div>

        {/* Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }} className="glass-card p-4 sm:p-5">
          <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Tendência de Vendas</h3>
          {trend.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
                  <XAxis dataKey="label" stroke={CHART_AXIS_COLOR} fontSize={11} />
                  <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} />
                  <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
                  <Area type="monotone" dataKey="receita" stroke="hsl(40, 70%, 50%)" fill="hsl(40, 70%, 50%)" fillOpacity={0.15} strokeWidth={2} />
                  <Area type="monotone" dataKey="pedidos" stroke="hsl(210, 100%, 52%)" fill="hsl(210, 100%, 52%)" fillOpacity={0.1} strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
              <div className="flex justify-center gap-4 mt-2">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: "hsl(40, 70%, 50%)" }} /> Receita
                </div>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: "hsl(210, 100%, 52%)" }} /> Pedidos
                </div>
              </div>
            </>
          ) : <Empty />}
        </motion.div>
      </div>
    </div>
  );
};

export default Relatorios;
