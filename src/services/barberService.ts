import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Barber, BarberSchedule } from '@/types'

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function mapBarber(row: Record<string, unknown>): Barber {
  return {
    id: row.id as string,
    name: row.name as string,
    photo: (row.photo_url as string) || undefined,
    initials: getInitials(row.name as string),
    role: (row.role_title as string) || 'Barbeiro',
    phone: (row.phone as string) || '',
    email: (row.email as string) || '',
    specialties: (row.specialties as string[]) || [],
    rating: Number(row.rating) || 0,
    reviews: Number(row.reviews_count) || 0,
    appointments: Number(row.appointments_count) || 0,
    status: (row.status as string) === 'inativo' ? 'inativo' : 'ativo',
    commissionRate: Number(row.commission_rate) || 0,
  }
}

export async function getBarbers(pTenantId?: string): Promise<Barber[]> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('barbers')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name')

  if (error) throw new Error(error.message)
  return (data || []).map(mapBarber)
}

export async function getBarber(id: string): Promise<Barber> {
  const { data, error } = await supabase
    .from('barbers')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Barbeiro não encontrado')

  const barber = mapBarber(data)

  // Fetch schedule
  const { data: schedules } = await supabase
    .from('barber_schedules')
    .select('*')
    .eq('barber_id', id)
    .order('day_of_week')

  if (schedules && schedules.length > 0) {
    barber.schedule = schedules.map(s => ({
      day: s.day_name,
      short: s.short_name,
      open: s.open_time || '08:00',
      close: s.close_time || '19:00',
      breakStart: s.break_start || '',
      breakEnd: s.break_end || '',
      hasBreak: s.has_break ?? false,
      active: s.is_active ?? true,
    }))
  }

  return barber
}

export async function createBarber(barber: Omit<Barber, 'id' | 'initials' | 'rating' | 'reviews' | 'appointments'>): Promise<Barber> {
  const tenantId = await getTenantId()

  const { data, error } = await supabase
    .from('barbers')
    .insert({
      tenant_id: tenantId,
      name: barber.name,
      photo_url: barber.photo || null,
      role_title: barber.role || 'Barbeiro',
      phone: barber.phone || '',
      email: barber.email || '',
      specialties: barber.specialties || [],
      status: barber.status || 'ativo',
      commission_rate: barber.commissionRate || 0,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Create default schedule
  const days = [
    { dow: 1, name: 'Segunda-feira', short: 'Seg' },
    { dow: 2, name: 'Terça-feira', short: 'Ter' },
    { dow: 3, name: 'Quarta-feira', short: 'Qua' },
    { dow: 4, name: 'Quinta-feira', short: 'Qui' },
    { dow: 5, name: 'Sexta-feira', short: 'Sex' },
    { dow: 6, name: 'Sábado', short: 'Sáb' },
    { dow: 0, name: 'Domingo', short: 'Dom' },
  ]

  await supabase.from('barber_schedules').insert(
    days.map(d => ({
      barber_id: data.id,
      tenant_id: tenantId,
      day_of_week: d.dow,
      day_name: d.name,
      short_name: d.short,
      open_time: d.dow === 0 ? '' : '08:00',
      close_time: d.dow === 0 ? '' : d.dow === 6 ? '17:00' : '19:00',
      has_break: d.dow !== 0 && d.dow !== 6,
      break_start: d.dow !== 0 && d.dow !== 6 ? '12:00' : '',
      break_end: d.dow !== 0 && d.dow !== 6 ? '13:00' : '',
      is_active: d.dow !== 0,
    }))
  )

  return mapBarber(data)
}

export async function updateBarber(id: string, updates: Partial<Barber>): Promise<Barber> {
  const update: Record<string, unknown> = {}
  if (updates.name !== undefined) update.name = updates.name
  if (updates.photo !== undefined) update.photo_url = updates.photo
  if (updates.role !== undefined) update.role_title = updates.role
  if (updates.phone !== undefined) update.phone = updates.phone
  if (updates.email !== undefined) update.email = updates.email
  if (updates.specialties !== undefined) update.specialties = updates.specialties
  if (updates.status !== undefined) update.status = updates.status
  if (updates.commissionRate !== undefined) update.commission_rate = updates.commissionRate

  const { data, error } = await supabase
    .from('barbers')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapBarber(data)
}

export async function updateBarberSchedule(barberId: string, schedule: BarberSchedule[]): Promise<void> {
  const tenantId = await getTenantId()
  const dayMap: Record<string, number> = {
    'Segunda-feira': 1, 'Terça-feira': 2, 'Quarta-feira': 3,
    'Quinta-feira': 4, 'Sexta-feira': 5, 'Sábado': 6, 'Domingo': 0,
  }

  for (const s of schedule) {
    const dow = dayMap[s.day] ?? 1
    await supabase
      .from('barber_schedules')
      .upsert({
        barber_id: barberId,
        tenant_id: tenantId,
        day_of_week: dow,
        day_name: s.day,
        short_name: s.short,
        open_time: s.open,
        close_time: s.close,
        break_start: s.breakStart,
        break_end: s.breakEnd,
        has_break: s.hasBreak,
        is_active: s.active,
      }, { onConflict: 'barber_id,day_of_week' })
  }
}

export async function deleteBarber(id: string): Promise<void> {
  const { error } = await supabase
    .from('barbers')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}
