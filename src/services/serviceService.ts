import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Service } from '@/types'

function mapService(row: Record<string, unknown>): Service {
  return {
    id: row.id as string,
    name: row.name as string,
    duration: Number(row.duration),
    price: Number(row.price),
    description: (row.description as string) || '',
    popular: (row.is_popular as boolean) ?? false,
    active: (row.is_active as boolean) ?? true,
    photo: (row.photo_url as string) || undefined,
  }
}

export async function getServices(): Promise<Service[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('sort_order', { ascending: true })

  if (error) throw new Error(error.message)
  return (data || []).map(mapService)
}

export async function getService(id: string): Promise<Service> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Serviço não encontrado')
  return mapService(data)
}

export async function createService(service: Omit<Service, 'id'>): Promise<Service> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('services')
    .insert({
      tenant_id: tenantId,
      name: service.name,
      description: service.description || '',
      duration: service.duration,
      price: service.price,
      photo_url: service.photo || null,
      is_popular: service.popular ?? false,
      is_active: service.active ?? true,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapService(data)
}

export async function updateService(id: string, updates: Partial<Service>): Promise<Service> {
  const update: Record<string, unknown> = {}
  if (updates.name !== undefined) update.name = updates.name
  if (updates.description !== undefined) update.description = updates.description
  if (updates.duration !== undefined) update.duration = updates.duration
  if (updates.price !== undefined) update.price = updates.price
  if (updates.photo !== undefined) update.photo_url = updates.photo
  if (updates.popular !== undefined) update.is_popular = updates.popular
  if (updates.active !== undefined) update.is_active = updates.active

  const { data, error } = await supabase
    .from('services')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapService(data)
}

export async function deleteService(id: string): Promise<void> {
  const { error } = await supabase
    .from('services')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getActiveServices(pTenantId?: string): Promise<Service[]> {
  const tenantId = pTenantId || await getTenantId()
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .order('sort_order', { ascending: true })

  if (error) throw new Error(error.message)
  return (data || []).map(mapService)
}
