import { useState, useEffect, useMemo } from "react";
import DashboardStats from "@/components/dashboard/DashboardStats";
import BossInsights from "@/components/dashboard/BossInsights";
import DashboardCharts from "@/components/dashboard/DashboardCharts";
import TodayAppointments from "@/components/dashboard/TodayAppointments";
import PeriodFilter from "@/components/shared/PeriodFilter";
import {
  RiskClientsDialog,
  BirthdayClientsDialog,
} from "@/components/dashboard/ClientDialogs";
import {
  fetchDashboardStats,
  fetchCompletedAppointments,
  buildChartData,
  fetchServicePopularity,
  fetchHourlyOccupation,
  fetchBarberPerformance,
  type DashboardStats as DashboardStatsType,
} from "@/services/analyticsService";
import type { DateRange, CompletedAppointment } from "@/types";

const DashboardHome = () => {
  const [period, setPeriod] = useState<DateRange>({
    from: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    to: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0),
  });
  const [riskDialogOpen, setRiskDialogOpen] = useState(false);
  const [birthdayDialogOpen, setBirthdayDialogOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStatsType | null>(null);
  const [appointments, setAppointments] = useState<CompletedAppointment[]>([]);
  const [popData, setPopData] = useState<{name: string, value: number}[]>([]);
  const [occData, setOccData] = useState<{hora: string, taxa: number}[]>([]);
  const [perfData, setPerfData] = useState<{name: string, atendimentos: number, faturamento: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      try {
        const [statsData, aptsData, popRes, occRes, perfRes] = await Promise.all([
          fetchDashboardStats(period.from, period.to),
          fetchCompletedAppointments(period),
          fetchServicePopularity(period),
          fetchHourlyOccupation(period),
          fetchBarberPerformance(period),
        ]);
        setStats(statsData);
        setAppointments(aptsData);
        setPopData(popRes);
        setOccData(occRes);
        setPerfData(perfRes);
      } catch (err) {
        console.error("Erro ao carregar dashboard:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [period]);

  const chartData = useMemo(() => {
    const days = Math.ceil((period.to.getTime() - period.from.getTime()) / (1000 * 60 * 60 * 24));
    const groupBy = days > 60 ? 'month' : days > 14 ? 'week' : 'day';
    return buildChartData(appointments, groupBy);
  }, [appointments, period]);

  const totalRevenue = stats?.total_revenue ?? 0;
  const projectedRevenue = stats?.projected_revenue ?? 0;
  const totalAppointments = stats?.completed_appointments ?? 0;
  const totalClients = stats?.total_clients ?? 0;
  const pendingOrders = stats?.pending_orders ?? 0;
  const riskCount = stats?.risk_clients ?? 0;
  const birthdayCount = stats?.birthday_clients_this_month ?? 0;

  if (loading && !stats) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-muted-foreground">Carregando dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 flex-wrap">
        <PeriodFilter value={period} onChange={setPeriod} />
        <span className="text-xs text-muted-foreground">
          {totalAppointments} agendamentos • R$ {totalRevenue.toLocaleString("pt-BR")}
        </span>
      </div>

      <DashboardStats 
        appointmentCount={totalAppointments} 
        revenue={totalRevenue} 
        projectedRevenue={projectedRevenue}
        totalClients={totalClients}
        pendingOrders={pendingOrders}
      />

      <BossInsights
        riskCount={riskCount}
        birthdayCount={birthdayCount}
        onShowRisk={() => setRiskDialogOpen(true)}
        onShowBirthday={() => setBirthdayDialogOpen(true)}
      />

      <DashboardCharts 
        data={chartData} 
        servicePop={popData} 
        hourlyOcc={occData} 
        barberPerf={perfData} 
      />

      <TodayAppointments />

      <RiskClientsDialog open={riskDialogOpen} onClose={() => setRiskDialogOpen(false)} />
      <BirthdayClientsDialog open={birthdayDialogOpen} onClose={() => setBirthdayDialogOpen(false)} />
    </div>
  );
};

export default DashboardHome;
