import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { BarbershopSettings, DayHours } from '@/types'

export async function getSettings(pTenantId?: string): Promise<BarbershopSettings> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('tenants')
    .select('*')
    .eq('id', tenantId)
    .single()

  if (error || !data) throw new Error('Configurações não encontradas')

  return {
    slug: data.slug,
    name: data.name,
    slogan: data.slogan || '',
    address: data.address || '',
    phone: data.phone || '',
    whatsapp: data.whatsapp || '',
    email: data.email || '',
    instagram: data.instagram || '',
    website: data.website || '',
    description: data.description || '',
    openTime: data.open_time || '08:00',
    closeTime: data.close_time || '20:00',
    primaryColor: data.primary_color || '#D4A017',
    storeEnabled: data.store_enabled ?? false,
    isOpen: data.is_open ?? true,
    showWebsite: data.show_website ?? true,
    logo: data.logo_url || undefined,
    photos: data.photos || [],
  }
}

export async function updateSettings(settings: Partial<BarbershopSettings>): Promise<BarbershopSettings> {
  const tenantId = await getTenantId()

  const update: Record<string, unknown> = {}
  if (settings.slug !== undefined) update.slug = settings.slug?.trim().toLowerCase()
  if (settings.name !== undefined) update.name = settings.name
  if (settings.slogan !== undefined) update.slogan = settings.slogan
  if (settings.address !== undefined) update.address = settings.address
  if (settings.phone !== undefined) update.phone = settings.phone
  if (settings.whatsapp !== undefined) update.whatsapp = settings.whatsapp
  if (settings.email !== undefined) update.email = settings.email
  if (settings.instagram !== undefined) update.instagram = settings.instagram
  if (settings.website !== undefined) update.website = settings.website
  if (settings.description !== undefined) update.description = settings.description
  if (settings.openTime !== undefined) update.open_time = settings.openTime
  if (settings.closeTime !== undefined) update.close_time = settings.closeTime
  if (settings.primaryColor !== undefined) update.primary_color = settings.primaryColor
  if (settings.storeEnabled !== undefined) update.store_enabled = settings.storeEnabled
  if (settings.isOpen !== undefined) update.is_open = settings.isOpen
  if (settings.logo !== undefined) update.logo_url = settings.logo
  if (settings.photos !== undefined) update.photos = settings.photos

  const { error } = await supabase
    .from('tenants')
    .update(update)
    .eq('id', tenantId)

  if (error) throw new Error(error.message)
  return getSettings()
}

export async function getOperatingHours(pTenantId?: string): Promise<DayHours[]> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('operating_hours')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('day_of_week')

  if (error) throw new Error(error.message)
  return (data || []).map(h => ({
    day: h.day_name,
    short: h.short_name,
    open: h.open_time || '08:00',
    close: h.close_time || '19:00',
    breakStart: h.break_start || '',
    breakEnd: h.break_end || '',
    hasBreak: h.has_break ?? false,
    active: h.is_active ?? true,
  }))
}

export async function updateOperatingHours(hours: DayHours[]): Promise<DayHours[]> {
  const tenantId = await getTenantId()

  for (let i = 0; i < hours.length; i++) {
    const h = hours[i]
    await supabase
      .from('operating_hours')
      .upsert({
        tenant_id: tenantId,
        day_of_week: i === 0 ? 1 : i === 6 ? 0 : i + 1, // adjust to match DB (0=Sunday)
        day_name: h.day,
        short_name: h.short,
        open_time: h.open,
        close_time: h.close,
        break_start: h.breakStart,
        break_end: h.breakEnd,
        has_break: h.hasBreak,
        is_active: h.active,
      }, { onConflict: 'tenant_id,day_of_week' })
  }

  return getOperatingHours()
}

export async function getPaymentMethods(): Promise<{ id: string; name: string; enabled: boolean }[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('payment_methods')
    .select('*')
    .eq('tenant_id', tenantId)

  if (error) throw new Error(error.message)
  return (data || []).map(pm => ({
    id: pm.id,
    name: pm.name,
    enabled: pm.is_enabled ?? true,
  }))
}

export async function togglePaymentMethod(id: string, enabled: boolean): Promise<void> {
  const { error } = await supabase
    .from('payment_methods')
    .update({ is_enabled: enabled })
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getServices(pTenantId?: string): Promise<{ id: string; name: string; duration: number; price: number; description: string; active: boolean }[]> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('name')

  if (error) throw new Error(error.message)
  return (data || []).map(s => ({
    id: s.id,
    name: s.name,
    duration: s.duration || 30,
    price: Number(s.price),
    description: s.description || '',
    active: s.is_active ?? true,
  }))
}
