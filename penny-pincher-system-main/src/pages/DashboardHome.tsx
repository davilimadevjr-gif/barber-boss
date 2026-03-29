import { useState, useMemo } from "react";
import { startOfMonth, endOfMonth } from "date-fns";
import DashboardStats from "@/components/dashboard/DashboardStats";
import BossInsights from "@/components/dashboard/BossInsights";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import TodayAppointments from "@/components/dashboard/TodayAppointments";
import PeriodFilter from "@/components/shared/PeriodFilter";
import {
  RiskClientsDialog,
  BirthdayClientsDialog,
  RISK_CLIENTS_COUNT,
  BIRTHDAY_CLIENTS_COUNT,
} from "@/components/dashboard/ClientDialogs";
import {
  allAppointments,
  filterByRange,
  sumValues,
  autoAggregate,
} from "@/lib/mockFinanceData";
import type { DateRange } from "@/types";

const TODAY = new Date(2026, 2, 25);

const DashboardHome = () => {
  const [period, setPeriod] = useState<DateRange>({
    from: startOfMonth(TODAY),
    to: endOfMonth(TODAY),
  });
  const [riskDialogOpen, setRiskDialogOpen] = useState(false);
  const [birthdayDialogOpen, setBirthdayDialogOpen] = useState(false);

  const filteredApts = useMemo(() => filterByRange(allAppointments, period), [period]);
  const chartData = useMemo(() => autoAggregate(filteredApts, period), [filteredApts, period]);

  const totalRevenue = useMemo(() => sumValues(filteredApts), [filteredApts]);
  const totalAppointments = filteredApts.length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <PeriodFilter value={period} onChange={setPeriod} />
        <span className="text-xs text-muted-foreground">
          {totalAppointments} agendamentos • R$ {totalRevenue.toLocaleString("pt-BR")}
        </span>
      </div>

      <DashboardStats appointmentCount={totalAppointments} revenue={totalRevenue} />

      <BossInsights
        riskCount={RISK_CLIENTS_COUNT}
        birthdayCount={BIRTHDAY_CLIENTS_COUNT}
        onShowRisk={() => setRiskDialogOpen(true)}
        onShowBirthday={() => setBirthdayDialogOpen(true)}
      />

      <DashboardCharts data={chartData} />

      <TodayAppointments />

      <RiskClientsDialog open={riskDialogOpen} onClose={() => setRiskDialogOpen(false)} />
      <BirthdayClientsDialog open={birthdayDialogOpen} onClose={() => setBirthdayDialogOpen(false)} />
    </div>
  );
};

export default DashboardHome;
