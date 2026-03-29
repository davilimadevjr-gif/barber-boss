import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { CompletedAppointment, Expense, ChartPoint, CashFlowPoint, DateRange, PaymentMethod } from '@/types'

// =============================================
// DATA FETCHING (replaces mock arrays)
// =============================================

export async function fetchCompletedAppointments(range?: DateRange): Promise<CompletedAppointment[]> {
  const tenantId = await getTenantId()
  let query = supabase
    .from('appointments')
    .select(`
      id, appointment_date, value, payment_method,
      clients!appointments_client_id_fkey(name),
      services!appointments_service_id_fkey(name),
      barbers!appointments_barber_id_fkey(name)
    `)
    .eq('tenant_id', tenantId)
    .eq('status', 'completed')
    .order('appointment_date', { ascending: false })

  if (range) {
    query = query
      .gte('appointment_date', range.from.toISOString().split('T')[0])
      .lte('appointment_date', range.to.toISOString().split('T')[0])
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)

  return (data || []).map(row => {
    const c = row.clients as Record<string, unknown> | null
    const s = row.services as Record<string, unknown> | null
    const b = row.barbers as Record<string, unknown> | null
    return {
      id: row.id,
      date: new Date(row.appointment_date),
      client: c ? (c.name as string) : '',
      service: s ? (s.name as string) : '',
      barber: b ? (b.name as string) : '',
      value: Number(row.value),
      paymentMethod: (row.payment_method || 'Dinheiro') as PaymentMethod,
    }
  })
}

export async function fetchExpenses(range?: DateRange): Promise<Expense[]> {
  const tenantId = await getTenantId()
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('expense_date', { ascending: false })

  if (range) {
    query = query
      .gte('expense_date', range.from.toISOString().split('T')[0])
      .lte('expense_date', range.to.toISOString().split('T')[0])
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)

  return (data || []).map(row => ({
    id: row.id,
    name: row.name,
    value: Number(row.value),
    date: new Date(row.expense_date),
    category: row.category as 'fixa' | 'variavel',
    description: row.description || '',
  }))
}

// =============================================
// DASHBOARD STATS (via RPC)
// =============================================

export interface DashboardStats {
  total_appointments: number
  completed_appointments: number
  total_revenue: number
  total_expenses: number
  total_clients: number
  risk_clients: number
  birthday_clients_this_month: number
  active_barbers: number
  projected_revenue: number
  pending_orders: number
}

export async function fetchDashboardStats(dateFrom?: Date, dateTo?: Date): Promise<DashboardStats> {
  const params: Record<string, string> = {}
  if (dateFrom) params.p_date_from = dateFrom.toISOString().split('T')[0]
  if (dateTo) params.p_date_to = dateTo.toISOString().split('T')[0]

  const { data, error } = await supabase.rpc('get_dashboard_stats', params)
  if (error) throw new Error(error.message)

  const stats = (data as unknown) as DashboardStats
  if (!stats) return {
    total_appointments: 0, completed_appointments: 0, total_revenue: 0, total_expenses: 0, total_clients: 0, risk_clients: 0,
    birthday_clients_this_month: 0, active_barbers: 0, projected_revenue: 0, pending_orders: 0
  }
  return {
    total_appointments: stats.total_appointments || 0,
    completed_appointments: stats.completed_appointments || 0,
    total_revenue: Number(stats.total_revenue) || 0,
    total_expenses: Number(stats.total_expenses) || 0,
    total_clients: stats.total_clients || 0,
    risk_clients: stats.risk_clients || 0,
    birthday_clients_this_month: stats.birthday_clients_this_month || 0,
    active_barbers: stats.active_barbers || 0,
    projected_revenue: Number(stats.projected_revenue) || 0,
    pending_orders: stats.pending_orders || 0,
  }
}

export async function fetchPaymentBreakdown(dateFrom?: Date, dateTo?: Date) {
  const params: Record<string, string> = {}
  if (dateFrom) params.p_date_from = dateFrom.toISOString().split('T')[0]
  if (dateTo) params.p_date_to = dateTo.toISOString().split('T')[0]

  const { data, error } = await supabase.rpc('get_payment_breakdown', params)
  if (error) throw new Error(error.message)

  return (data || []).map((row: Record<string, unknown>) => ({
    method: row.method as string,
    total: Number(row.total),
    percentage: Number(row.percentage),
  }))
}

export async function fetchServicePopularity(range: DateRange) {
  const tenantId = await getTenantId()
  const { data, error } = await (supabase as any).rpc('get_service_popularity', { 
    p_tenant_id: tenantId,
    p_date_from: range.from.toISOString().split('T')[0],
    p_date_to: range.to.toISOString().split('T')[0]
  })
  if (error) throw new Error(error.message)
  return data as { name: string, value: number }[]
}

export async function fetchHourlyOccupation(range: DateRange) {
  const tenantId = await getTenantId()
  const { data, error } = await (supabase as any).rpc('get_hourly_occupation', {
    p_tenant_id: tenantId,
    p_date_from: range.from.toISOString().split('T')[0],
    p_date_to: range.to.toISOString().split('T')[0]
  })
  if (error) throw new Error(error.message)
  return data as { hora: string, taxa: number }[]
}

export async function fetchBarberPerformance(range: DateRange) {
  const tenantId = await getTenantId()
  const { data, error } = await (supabase as any).rpc('get_barber_performance', {
    p_tenant_id: tenantId,
    p_start: range.from.toISOString().split('T')[0],
    p_end: range.to.toISOString().split('T')[0]
  })
  if (error) throw new Error(error.message)
  return data as { name: string, atendimentos: number, faturamento: number }[]
}

// =============================================
// UTILITY / AGGREGATION FUNCTIONS (pure functions, no DB)
// =============================================

export function filterByRange<T extends { date: Date }>(items: T[], range: DateRange): T[] {
  return items.filter(i => i.date >= range.from && i.date <= range.to)
}

export function sumValues<T extends { value: number }>(items: T[]): number {
  return items.reduce((sum, i) => sum + i.value, 0)
}

export function buildChartData(appointments: CompletedAppointment[], groupBy: 'day' | 'week' | 'month' = 'day'): ChartPoint[] {
  const map = new Map<string, { count: number; revenue: number }>()

  for (const a of appointments) {
    let key: string
    if (groupBy === 'month') {
      key = `${a.date.getFullYear()}-${String(a.date.getMonth() + 1).padStart(2, '0')}`
    } else if (groupBy === 'week') {
      const weekStart = new Date(a.date)
      weekStart.setDate(weekStart.getDate() - weekStart.getDay())
      key = weekStart.toISOString().split('T')[0]
    } else {
      key = a.date.toISOString().split('T')[0]
    }

    const existing = map.get(key) || { count: 0, revenue: 0 }
    existing.count++
    existing.revenue += a.value
    map.set(key, existing)
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, data]) => ({
      label,
      agendamentos: data.count,
      faturamento: data.revenue,
    }))
}

export function buildCashFlow(
  appointments: CompletedAppointment[],
  expenses: Expense[],
  groupBy: 'day' | 'week' | 'month' = 'day'
): CashFlowPoint[] {
  const map = new Map<string, { receita: number; despesa: number }>()

  const getKey = (date: Date) => {
    if (groupBy === 'month') return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    if (groupBy === 'week') {
      const ws = new Date(date)
      ws.setDate(ws.getDate() - ws.getDay())
      return ws.toISOString().split('T')[0]
    }
    return date.toISOString().split('T')[0]
  }

  for (const a of appointments) {
    const key = getKey(a.date)
    const e = map.get(key) || { receita: 0, despesa: 0 }
    e.receita += a.value
    map.set(key, e)
  }

  for (const exp of expenses) {
    const key = getKey(exp.date)
    const e = map.get(key) || { receita: 0, despesa: 0 }
    e.despesa += exp.value
    map.set(key, e)
  }

  return Array.from(map.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([label, data]) => ({
      label,
      receita: data.receita,
      despesa: data.despesa,
    }))
}

export function paymentBreakdownFromAppointments(appointments: CompletedAppointment[]) {
  const map = new Map<string, number>()
  let total = 0

  for (const a of appointments) {
    const method = a.paymentMethod || 'Dinheiro'
    map.set(method, (map.get(method) || 0) + a.value)
    total += a.value
  }

  return Array.from(map.entries()).map(([method, value]) => ({
    method,
    total: value,
    percentage: total > 0 ? Math.round((value / total) * 1000) / 10 : 0,
  }))
}

// Helper to create date ranges
export function getDateRange(period: '7d' | '15d' | '30d' | '90d' | 'all'): DateRange {
  const to = new Date()
  const from = new Date()

  switch (period) {
    case '7d': from.setDate(from.getDate() - 7); break
    case '15d': from.setDate(from.getDate() - 15); break
    case '30d': from.setDate(from.getDate() - 30); break
    case '90d': from.setDate(from.getDate() - 90); break
    case 'all': from.setFullYear(from.getFullYear() - 5); break
  }

  return { from, to }
}
