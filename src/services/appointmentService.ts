import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Appointment, CutHistoryItem } from '@/types'

/**
 * Get the clients.id for the currently logged-in user (by profile_id)
 */
export async function getMyClientId(): Promise<string | null> {
  // @ts-ignore - types are updated but lint may be stale
  const { data, error } = await supabase.rpc('get_my_client_id')
  if (error || !data) return null
  return data as string
}

/**
 * Ensures the current user has a record in the 'clients' table.
 * Useful for admins who want to test the client flow.
 */
export async function ensureClientProfile(pTenantId?: string): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Usuário não autenticado')

  // Check if client record already exists
  const existingClientId = await getMyClientId()
  if (existingClientId) return existingClientId

  // Get profile data to replicate in clients table
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!profile) throw new Error('Perfil não encontrado')

  const tenantId = pTenantId || await getTenantId()

  // Create client record
  const { data: newClient, error: insertError } = await supabase
    .from('clients')
    .insert({
      tenant_id: tenantId,
      profile_id: user.id,
      name: profile.full_name,
      phone: profile.phone || '',
      email: profile.email || user.email || '',
      birthday: profile.birthday || null,
    })
    .select('id')
    .single()

  if (insertError) throw new Error(insertError.message)
  return newClient.id
}

/**
 * Creates a client record for a guest (no profile_id).
 */
export async function createGuestClient(client: {
  tenantId: string
  name: string
  phone: string
  email?: string
}): Promise<string> {
  const { data, error } = await supabase
    .from('clients')
    .insert({
      tenant_id: client.tenantId,
      name: client.name,
      phone: client.phone,
      email: client.email || '',
    })
    .select('id')
    .single()

  if (error) throw new Error(error.message)
  return data.id
}

function mapAppointment(row: Record<string, unknown>): Appointment {
  const barberData = row.barbers as Record<string, unknown> | null
  const clientData = row.clients as Record<string, unknown> | null
  const serviceData = row.services as Record<string, unknown> | null

  return {
    id: row.id as string,
    clientId: row.client_id as string,
    clientName: clientData ? (clientData.name as string) : '',
    barberId: row.barber_id as string,
    barberName: barberData ? (barberData.name as string) : '',
    serviceId: row.service_id as string,
    serviceName: serviceData ? (serviceData.name as string) : '',
    date: row.appointment_date as string,
    time: row.appointment_time as string,
    duration: Number(row.duration),
    status: (row.status as string) as Appointment['status'] || 'pending',
    value: Number(row.value),
    paymentMethod: (row.payment_method as Appointment['paymentMethod']) || undefined,
  }
}

const SELECT_WITH_JOINS = `
  *,
  clients!appointments_client_id_fkey(name),
  barbers!appointments_barber_id_fkey(name),
  services!appointments_service_id_fkey(name)
`

export async function getAppointments(filters?: { date?: string; from?: string; to?: string }): Promise<Appointment[]> {
  const tenantId = await getTenantId()
  let query = supabase
    .from('appointments')
    .select(SELECT_WITH_JOINS)
    .eq('tenant_id', tenantId)
    .order('appointment_date', { ascending: false })
    .order('appointment_time', { ascending: true })

  if (filters?.date) {
    query = query.eq('appointment_date', filters.date)
  }
  if (filters?.from) {
    query = query.gte('appointment_date', filters.from)
  }
  if (filters?.to) {
    query = query.lte('appointment_date', filters.to)
  }

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data || []).map(mapAppointment)
}

export async function getUpcomingAppointments(profileId: string): Promise<Appointment[]> {
  // Look up the client record for this profile
  const { data: clientRow } = await supabase
    .from('clients')
    .select('id')
    .eq('profile_id', profileId)
    .single()

  if (!clientRow?.id) return []

  const { data, error } = await supabase
    .from('appointments')
    .select(SELECT_WITH_JOINS)
    .eq('client_id', clientRow.id)
    .in('status', ['pending', 'confirmed'])
    .order('appointment_date', { ascending: true })
    .order('appointment_time', { ascending: true })

  if (error) throw new Error(error.message)
  return (data || []).map(mapAppointment)
}

export async function getAppointment(id: string): Promise<Appointment> {
  const { data, error } = await supabase
    .from('appointments')
    .select(SELECT_WITH_JOINS)
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Agendamento não encontrado')
  return mapAppointment(data)
}

export async function createAppointment(apt: {
  clientId: string
  barberId: string
  serviceId: string
  date: string
  time: string
  duration: number
  value: number
}, pTenantId?: string): Promise<Appointment> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('appointments')
    .insert({
      tenant_id: tenantId,
      client_id: apt.clientId,
      barber_id: apt.barberId,
      service_id: apt.serviceId,
      appointment_date: apt.date,
      appointment_time: apt.time,
      duration: apt.duration,
      value: apt.value,
      status: 'pending',
    })
    .select(SELECT_WITH_JOINS)
    .single()

  if (error) throw new Error(error.message)
  return mapAppointment(data)
}

export async function updateAppointmentStatus(
  id: string,
  status: Appointment['status'],
  paymentMethod?: string
): Promise<Appointment> {
  const update: Record<string, unknown> = { status }
  if (paymentMethod) update.payment_method = paymentMethod

  const { data, error } = await supabase
    .from('appointments')
    .update(update)
    .eq('id', id)
    .select(SELECT_WITH_JOINS)
    .single()

  if (error) throw new Error(error.message)
  return mapAppointment(data)
}

export async function deleteAppointment(id: string): Promise<void> {
  const { error } = await supabase
    .from('appointments')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getTodayAppointments(): Promise<Appointment[]> {
  const today = new Date().toISOString().split('T')[0]
  return getAppointments({ date: today })
}

export async function getAppointmentsByBarber(barberId: string, date: string): Promise<Appointment[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('appointments')
    .select(SELECT_WITH_JOINS)
    .eq('tenant_id', tenantId)
    .eq('barber_id', barberId)
    .eq('appointment_date', date)
    .order('appointment_time')

  if (error) throw new Error(error.message)
  return (data || []).map(mapAppointment)
}

export async function getCompletedAppointments(
  dateFrom?: string,
  dateTo?: string
): Promise<Appointment[]> {
  const tenantId = await getTenantId()
  let query = supabase
    .from('appointments')
    .select(SELECT_WITH_JOINS)
    .eq('tenant_id', tenantId)
    .eq('status', 'completed')
    .order('appointment_date', { ascending: false })

  if (dateFrom) query = query.gte('appointment_date', dateFrom)
  if (dateTo) query = query.lte('appointment_date', dateTo)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data || []).map(mapAppointment)
}

/**
 * Get cut history for a specific client (used in client app)
 */
export async function getClientCutHistory(clientId: string): Promise<CutHistoryItem[]> {
  const { data, error } = await supabase
    .from('appointments')
    .select(`
      id,
      appointment_date,
      value,
      status,
      services!appointments_service_id_fkey(name),
      barbers!appointments_barber_id_fkey(name)
    `)
    .eq('client_id', clientId)
    .in('status', ['completed', 'confirmed', 'pending'])
    .order('appointment_date', { ascending: false })
    .limit(50)

  if (error) throw new Error(error.message)
  return (data || []).map(row => {
    const serviceData = row.services as Record<string, unknown> | null
    const barberData = row.barbers as Record<string, unknown> | null
    return {
      id: row.id,
      date: row.appointment_date,
      serviceName: serviceData ? (serviceData.name as string) : '',
      barberName: barberData ? (barberData.name as string) : '',
      value: Number(row.value),
      status: row.status || 'pending',
    }
  })
}

export async function getAvailableSlots(
  barberId: string, 
  date: string, 
  duration: number = 30,
  pTenantId?: string
): Promise<string[]> {
  const tenantId = pTenantId || await getTenantId()

  const { data: barber } = await supabase
    .from('barber_schedules')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('barber_id', barberId)
    .eq('is_active', true)

  const dayOfWeek = new Date(date + 'T12:00:00').getDay()
  const scheduleForDay = barber?.find(s => s.day_of_week === dayOfWeek)

  if (!scheduleForDay) return []

  const { data: appointments } = await supabase
    .from('appointments')
    .select('appointment_time, duration')
    .eq('tenant_id', tenantId)
    .eq('barber_id', barberId)
    .eq('appointment_date', date)
    .neq('status', 'cancelled')

  const openTime = scheduleForDay.open_time || '08:00'
  const closeTime = scheduleForDay.close_time || '19:00'
  const startMins = parseInt(openTime.split(':')[0]) * 60 + parseInt(openTime.split(':')[1])
  const endMins = parseInt(closeTime.split(':')[0]) * 60 + parseInt(closeTime.split(':')[1])

  let breakStartMins = 0
  let breakEndMins = 0
  if (scheduleForDay.has_break && scheduleForDay.break_start && scheduleForDay.break_end) {
    breakStartMins = parseInt(scheduleForDay.break_start.split(':')[0]) * 60 + parseInt(scheduleForDay.break_start.split(':')[1])
    breakEndMins = parseInt(scheduleForDay.break_end.split(':')[0]) * 60 + parseInt(scheduleForDay.break_end.split(':')[1])
  }

  const bookedSlots = (appointments || []).map(a => {
    const s = parseInt(a.appointment_time.split(':')[0]) * 60 + parseInt(a.appointment_time.split(':')[1])
    return { start: s, end: s + Number(a.duration) }
  })

  const available: string[] = []
  const step = 30 // 30 min slots

  for (let m = startMins; m + duration <= endMins; m += step) {
    const isDuringBreak = scheduleForDay.has_break && (m + duration > breakStartMins && m < breakEndMins)
    const isBooked = bookedSlots.some(b => m < b.end && m + duration > b.start)

    if (!isDuringBreak && !isBooked) {
      const hh = Math.floor(m / 60).toString().padStart(2, '0')
      const mm = (m % 60).toString().padStart(2, '0')
      available.push(`${hh}:${mm}`)
    }
  }

  return available
}
