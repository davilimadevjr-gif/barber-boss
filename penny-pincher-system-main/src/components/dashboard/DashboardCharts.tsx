import { motion } from "framer-motion";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line, AreaChart, Area
} from "recharts";
import { CHART_TOOLTIP_STYLE, CHART_GRID_COLOR, CHART_AXIS_COLOR } from "@/constants/theme";
import type { ChartPoint } from "@/types";

const servicePopularity = [
  { name: "Corte+Barba", value: 85, color: "hsl(40, 70%, 50%)" },
  { name: "Degradê", value: 62, color: "hsl(210, 100%, 52%)" },
  { name: "Barba", value: 45, color: "hsl(142, 71%, 45%)" },
  { name: "Platinado", value: 18, color: "hsl(38, 92%, 50%)" },
  { name: "Social", value: 28, color: "hsl(0, 72%, 51%)" },
];

const hourlyOccupation = [
  { hora: "08h", taxa: 40 }, { hora: "09h", taxa: 65 }, { hora: "10h", taxa: 85 },
  { hora: "11h", taxa: 90 }, { hora: "12h", taxa: 30 }, { hora: "14h", taxa: 70 },
  { hora: "15h", taxa: 80 }, { hora: "16h", taxa: 75 }, { hora: "17h", taxa: 60 },
  { hora: "18h", taxa: 45 },
];

const barberPerformance = [
  { name: "Rafael", atendimentos: 142, faturamento: 10650 },
  { name: "Lucas", atendimentos: 98, faturamento: 7350 },
  { name: "André", atendimentos: 56, faturamento: 4200 },
];

interface DashboardChartsProps {
  data: ChartPoint[];
}

const DashboardCharts = ({ data }: DashboardChartsProps) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-4 sm:p-5">
      <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Agendamentos</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
          <XAxis dataKey="label" stroke={CHART_AXIS_COLOR} fontSize={10} interval="preserveStartEnd" />
          <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} />
          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
          <Bar dataKey="agendamentos" fill="hsl(40, 70%, 50%)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="glass-card p-4 sm:p-5">
      <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Faturamento (R$)</h3>
      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorFat" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0.3} />
              <stop offset="95%" stopColor="hsl(142, 71%, 45%)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
          <XAxis dataKey="label" stroke={CHART_AXIS_COLOR} fontSize={10} interval="preserveStartEnd" />
          <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} />
          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => [`R$ ${v.toLocaleString("pt-BR")}`, "Faturamento"]} />
          <Area type="monotone" dataKey="faturamento" stroke="hsl(142, 71%, 45%)" strokeWidth={2} fill="url(#colorFat)" />
        </AreaChart>
      </ResponsiveContainer>
    </motion.div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-4 sm:p-5">
      <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Serviços Mais Populares</h3>
      <div className="flex flex-col items-center">
        <ResponsiveContainer width="100%" height={200}>
          <PieChart>
            <Pie data={servicePopularity} cx="50%" cy="50%" innerRadius={45} outerRadius={80} dataKey="value" paddingAngle={2} label={false}>
              {servicePopularity.map((entry, i) => <Cell key={i} fill={entry.color} />)}
            </Pie>
            <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 mt-2">
          {servicePopularity.map((entry) => {
            const total = servicePopularity.reduce((s, e) => s + e.value, 0);
            const pct = Math.round((entry.value / total) * 100);
            return (
              <div key={entry.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                {entry.name} {pct}%
              </div>
            );
          })}
        </div>
      </div>
    </motion.div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="glass-card p-4 sm:p-5">
      <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Taxa de Ocupação por Hora</h3>
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={hourlyOccupation}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
          <XAxis dataKey="hora" stroke={CHART_AXIS_COLOR} fontSize={11} />
          <YAxis stroke={CHART_AXIS_COLOR} fontSize={11} unit="%" />
          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} formatter={(v: number) => [`${v}%`, "Ocupação"]} />
          <Line type="monotone" dataKey="taxa" stroke="hsl(210, 100%, 52%)" strokeWidth={3} dot={{ fill: "hsl(210, 100%, 52%)", r: 4 }} />
        </LineChart>
      </ResponsiveContainer>
    </motion.div>

    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-4 sm:p-5">
      <h3 className="font-display font-semibold mb-4 text-sm sm:text-base">Performance da Equipe</h3>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={barberPerformance} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} />
          <XAxis type="number" stroke={CHART_AXIS_COLOR} fontSize={11} />
          <YAxis dataKey="name" type="category" stroke={CHART_AXIS_COLOR} fontSize={11} width={60} />
          <Tooltip contentStyle={CHART_TOOLTIP_STYLE} />
          <Bar dataKey="atendimentos" fill="hsl(40, 70%, 50%)" radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </motion.div>
  </div>
);

export default DashboardCharts;
