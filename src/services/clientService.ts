import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Client } from '@/types'

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function mapClient(row: Record<string, unknown>): Client {
  return {
    id: row.id as string,
    name: row.name as string,
    phone: (row.phone as string) || '',
    email: (row.email as string) || '',
    lastVisit: (row.last_visit_at as string) || '',
    visits: Number(row.visits_count) || 0,
    totalSpent: Number(row.total_spent) || 0,
    risk: ((row.risk_level as string) || 'green') as 'green' | 'yellow' | 'red',
    birthday: (row.birthday as string) || '',
    initials: getInitials(row.name as string),
  }
}

export async function getClients(): Promise<Client[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name')

  if (error) throw new Error(error.message)
  return (data || []).map(mapClient)
}

export async function getClient(id: string): Promise<Client> {
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Cliente não encontrado')
  return mapClient(data)
}

export async function createClient(client: Omit<Client, 'id' | 'initials' | 'visits' | 'totalSpent' | 'risk' | 'lastVisit'>): Promise<Client> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('clients')
    .insert({
      tenant_id: tenantId,
      name: client.name,
      phone: client.phone || '',
      email: client.email || '',
      birthday: client.birthday || null,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapClient(data)
}

export async function updateClient(id: string, updates: Partial<Client>): Promise<Client> {
  const update: Record<string, unknown> = {}
  if (updates.name !== undefined) update.name = updates.name
  if (updates.phone !== undefined) update.phone = updates.phone
  if (updates.email !== undefined) update.email = updates.email
  if (updates.birthday !== undefined) update.birthday = updates.birthday

  const { data, error } = await supabase
    .from('clients')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapClient(data)
}

export async function deleteClient(id: string): Promise<void> {
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getBirthdayClients(): Promise<Client[]> {
  const { data, error } = await supabase.rpc('get_birthday_clients')
  if (error) throw new Error(error.message)
  return (data || []).map(mapClient)
}

export async function searchClients(query: string): Promise<Client[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('clients')
    .select('*')
    .eq('tenant_id', tenantId)
    .or(`name.ilike.%${query}%,phone.ilike.%${query}%,email.ilike.%${query}%`)
    .order('name')
    .limit(20)

  if (error) throw new Error(error.message)
  return (data || []).map(mapClient)
}

export async function sendMessage(clientId: string, message: string): Promise<void> {
  const client = await getClient(clientId)
  if (!client.phone) throw new Error('Cliente sem telefone')

  const phone = client.phone.replace(/\D/g, '')
  const fullPhone = phone.startsWith('55') ? phone : `55${phone}`
  const encodedMessage = encodeURIComponent(message)

  window.open(`https://wa.me/${fullPhone}?text=${encodedMessage}`, '_blank')
}
