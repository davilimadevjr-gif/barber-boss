import { startOfDay, endOfDay, isWithinInterval, format, eachDayOfInterval, eachWeekOfInterval, eachMonthOfInterval, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import type { DateRange, CompletedAppointment, Expense, ChartPoint, CashFlowPoint } from "@/types";

// Generate ~3 months of appointment data
const generateAppointments = (): CompletedAppointment[] => {
  const services = [
    { name: "Corte Social", value: 45 },
    { name: "Corte Degradê", value: 55 },
    { name: "Barba", value: 35 },
    { name: "Corte + Barba", value: 75 },
    { name: "Platinado", value: 120 },
    { name: "Hidratação", value: 40 },
    { name: "Sobrancelha", value: 20 },
  ];
  const clients = ["Carlos Silva", "Marcos Oliveira", "Pedro Santos", "André Costa", "Bruno Ferreira", "Diego Lima", "Felipe Martins", "Gustavo Reis", "Thiago Ribeiro", "Paulo Andrade"];
  const barbers = ["Rafael", "Lucas", "André"];
  const methods: CompletedAppointment["paymentMethod"][] = ["PIX", "Cartão Crédito", "Cartão Débito", "Dinheiro"];

  const appointments: CompletedAppointment[] = [];
  let id = 1;

  // Jan 1 2026 to Mar 25 2026
  for (let month = 0; month <= 2; month++) {
    const daysInMonth = month === 1 ? 28 : month === 0 ? 31 : 25;
    for (let day = 1; day <= daysInMonth; day++) {
      const date = new Date(2026, month, day);
      const dow = date.getDay();
      if (dow === 0) continue; // closed sundays

      const aptsPerDay = dow === 6 ? 6 : 8 + Math.floor(Math.random() * 5);
      for (let a = 0; a < aptsPerDay; a++) {
        const svc = services[Math.floor(Math.random() * services.length)];
        appointments.push({
          id: String(id++),
          date,
          client: clients[Math.floor(Math.random() * clients.length)],
          service: svc.name,
          barber: barbers[Math.floor(Math.random() * barbers.length)],
          value: svc.value,
          paymentMethod: methods[Math.floor(Math.random() * methods.length)],
        });
      }
    }
  }
  return appointments;
};

export const allAppointments = generateAppointments();


const generateExpenses = (): Expense[] => {
  const fixedExpenses = [
    { name: "Aluguel", value: 3500, category: "fixa" as const },
    { name: "Internet", value: 200, category: "fixa" as const },
    { name: "Energia", value: 450, category: "fixa" as const },
    { name: "Água", value: 150, category: "fixa" as const },
    { name: "Contador", value: 300, category: "fixa" as const },
  ];
  const variableExpenses = [
    { name: "Produtos (atacado)", value: 850, category: "variavel" as const },
    { name: "Material de limpeza", value: 120, category: "variavel" as const },
    { name: "Manutenção equipamentos", value: 200, category: "variavel" as const },
  ];

  const expenses: Expense[] = [];
  let id = 1;

  for (let month = 0; month <= 2; month++) {
    // Fixed expenses on day 5
    fixedExpenses.forEach((e) => {
      const day = Math.min(5, month === 2 ? 5 : 5);
      expenses.push({
        id: String(id++),
        name: e.name,
        value: e.value,
        date: new Date(2026, month, day),
        category: e.category,
        description: `${e.name} - ${format(new Date(2026, month, 1), "MMMM yyyy", { locale: ptBR })}`,
      });
    });

    // Variable expenses scattered
    variableExpenses.forEach((e) => {
      const day = 10 + Math.floor(Math.random() * 10);
      const actualDay = month === 2 ? Math.min(day, 25) : day;
      expenses.push({
        id: String(id++),
        name: e.name,
        value: e.value + Math.floor(Math.random() * 100) - 50,
        date: new Date(2026, month, actualDay),
        category: e.category,
        description: "",
      });
    });
  }

  return expenses;
};

export const initialExpenses = generateExpenses();

// --- Filtering helpers ---

export const filterByRange = <T extends { date: Date }>(items: T[], range: DateRange): T[] =>
  items.filter((item) =>
    isWithinInterval(startOfDay(item.date), {
      start: startOfDay(range.from),
      end: endOfDay(range.to),
    })
  );

// --- Aggregation helpers ---

export const sumValues = (items: { value: number }[]) => items.reduce((s, i) => s + i.value, 0);



export const aggregateByDay = (appointments: CompletedAppointment[], range: DateRange): ChartPoint[] => {
  const days = eachDayOfInterval({ start: range.from, end: range.to });
  return days.map((d) => {
    const dayApts = appointments.filter((a) => format(a.date, "yyyy-MM-dd") === format(d, "yyyy-MM-dd"));
    return {
      label: format(d, "dd/MM"),
      agendamentos: dayApts.length,
      faturamento: sumValues(dayApts),
    };
  });
};

export const aggregateByWeek = (appointments: CompletedAppointment[], range: DateRange): ChartPoint[] => {
  const weeks = eachWeekOfInterval({ start: range.from, end: range.to }, { weekStartsOn: 1 });
  return weeks.map((w, i) => {
    const weekEnd = new Date(w);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const weekApts = appointments.filter((a) => {
      const ad = startOfDay(a.date);
      return ad >= startOfDay(w) && ad <= endOfDay(weekEnd);
    });
    return {
      label: `Sem ${i + 1}`,
      agendamentos: weekApts.length,
      faturamento: sumValues(weekApts),
    };
  });
};

export const aggregateByMonth = (appointments: CompletedAppointment[], range: DateRange): ChartPoint[] => {
  const monthStarts = eachMonthOfInterval({ start: range.from, end: range.to });
  return monthStarts.map((m) => {
    const monthApts = appointments.filter((a) => a.date.getMonth() === m.getMonth() && a.date.getFullYear() === m.getFullYear());
    return {
      label: format(m, "MMM", { locale: ptBR }),
      agendamentos: monthApts.length,
      faturamento: sumValues(monthApts),
    };
  });
};

export const autoAggregate = (appointments: CompletedAppointment[], range: DateRange): ChartPoint[] => {
  const diffDays = Math.ceil((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 2) return aggregateByDay(appointments, range);
  if (diffDays <= 45) return aggregateByDay(appointments, range);
  if (diffDays <= 120) return aggregateByWeek(appointments, range);
  return aggregateByMonth(appointments, range);
};



export const buildCashFlow = (
  appointments: CompletedAppointment[],
  expenses: Expense[],
  range: DateRange
): CashFlowPoint[] => {
  const diffDays = Math.ceil((range.to.getTime() - range.from.getTime()) / (1000 * 60 * 60 * 24));

  if (diffDays <= 2) {
    const days = eachDayOfInterval({ start: range.from, end: range.to });
    return days.map((d) => {
      const key = format(d, "yyyy-MM-dd");
      return {
        label: format(d, "dd/MM"),
        receita: sumValues(appointments.filter((a) => format(a.date, "yyyy-MM-dd") === key)),
        despesa: sumValues(expenses.filter((e) => format(e.date, "yyyy-MM-dd") === key)),
      };
    });
  }

  if (diffDays <= 45) {
    const days = eachDayOfInterval({ start: range.from, end: range.to });
    return days.map((d) => {
      const key = format(d, "yyyy-MM-dd");
      return {
        label: format(d, "dd/MM"),
        receita: sumValues(appointments.filter((a) => format(a.date, "yyyy-MM-dd") === key)),
        despesa: sumValues(expenses.filter((e) => format(e.date, "yyyy-MM-dd") === key)),
      };
    });
  }

  if (diffDays <= 120) {
    const weeks = eachWeekOfInterval({ start: range.from, end: range.to }, { weekStartsOn: 1 });
    return weeks.map((w, i) => {
      const weekEnd = new Date(w);
      weekEnd.setDate(weekEnd.getDate() + 6);
      return {
        label: `Sem ${i + 1}`,
        receita: sumValues(appointments.filter((a) => startOfDay(a.date) >= startOfDay(w) && startOfDay(a.date) <= endOfDay(weekEnd))),
        despesa: sumValues(expenses.filter((e) => startOfDay(e.date) >= startOfDay(w) && startOfDay(e.date) <= endOfDay(weekEnd))),
      };
    });
  }

  const monthStarts = eachMonthOfInterval({ start: range.from, end: range.to });
  return monthStarts.map((m) => ({
    label: format(m, "MMM", { locale: ptBR }),
    receita: sumValues(appointments.filter((a) => a.date.getMonth() === m.getMonth() && a.date.getFullYear() === m.getFullYear())),
    despesa: sumValues(expenses.filter((e) => e.date.getMonth() === m.getMonth() && e.date.getFullYear() === m.getFullYear())),
  }));
};

export const paymentBreakdown = (appointments: CompletedAppointment[]) => {
  const methods: Record<string, number> = {};
  appointments.forEach((a) => {
    methods[a.paymentMethod] = (methods[a.paymentMethod] || 0) + a.value;
  });
  const total = Object.values(methods).reduce((s, v) => s + v, 0) || 1;
  return Object.entries(methods)
    .map(([method, value]) => ({ method, value, pct: Math.round((value / total) * 100) }))
    .sort((a, b) => b.value - a.value);
};
