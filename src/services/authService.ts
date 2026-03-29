import { supabase } from '@/integrations/supabase/client'
import { clearTenantCache } from '@/lib/supabaseHelpers'
import type { User } from '@/types'

function getInitials(name: string): string {
  return name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)
}

function mapRole(dbRole: string): 'admin' | 'cliente' | 'barber' {
  if (dbRole === 'owner') return 'admin'
  if (dbRole === 'barber') return 'barber'
  return 'cliente'
}

function dbRoleFromFrontend(role: 'admin' | 'cliente'): string {
  return role === 'admin' ? 'owner' : 'cliente'
}

export async function signIn(email: string, password: string, _role: 'admin' | 'cliente'): Promise<User> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) throw new Error(error.message)
  if (!data.user) throw new Error('Usuário não encontrado')

  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', data.user.id)
    .single()

  if (profileError || !profile) throw new Error('Perfil não encontrado')

  return {
    id: profile.id,
    name: profile.full_name,
    phone: profile.phone || '',
    email: profile.email || data.user.email || '',
    role: mapRole(profile.role),
    avatar: profile.avatar_url || undefined,
    initials: getInitials(profile.full_name),
    tenantId: profile.tenant_id || undefined,
    birthday: profile.birthday || undefined,
  }
}

export async function signOut(): Promise<void> {
  clearTenantCache()
  await supabase.auth.signOut()
}

export async function getCurrentUser(): Promise<User | null> {
  const { data: { session } } = await supabase.auth.getSession()
  if (!session?.user) return null

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', session.user.id)
    .single()

  if (!profile) return null

  return {
    id: profile.id,
    name: profile.full_name,
    phone: profile.phone || '',
    email: profile.email || session.user.email || '',
    role: mapRole(profile.role),
    avatar: profile.avatar_url || undefined,
    initials: getInitials(profile.full_name),
    tenantId: profile.tenant_id || undefined,
    birthday: profile.birthday || undefined,
  }
}

export async function signUp(
  email: string,
  password: string,
  name: string,
  role: 'admin' | 'cliente',
  phone?: string,
  birthday?: string,
  barbershopSlug?: string
): Promise<User> {
  const dbRole = dbRoleFromFrontend(role)

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        full_name: name,
        phone: phone || '',
        role: dbRole,
        birthday: birthday || '',
      },
    },
  })

  if (error) throw new Error(error.message)
  if (!data.user) throw new Error('Erro ao criar conta')

  // Wait for triggers to execute (handle_new_user creates profile)
  await new Promise(resolve => setTimeout(resolve, 1500))

  let tenantId: string | undefined

  if (role === 'cliente') {
    // Clients must provide a barbershop code to be linked to a tenant
    if (!barbershopSlug) {
      throw new Error('Informe o código da barbearia para se cadastrar como cliente')
    }

    // Assign client to the tenant using the secure RPC function
    const { data: assignResult, error: assignError } = await supabase.rpc(
      'assign_client_to_tenant',
      { p_profile_id: data.user.id, p_tenant_slug: barbershopSlug }
    )

    if (assignError) throw new Error(assignError.message)

    const result = assignResult as { success: boolean; error?: string; tenant_id?: string }
    if (!result.success) {
      throw new Error(result.error || 'Erro ao associar à barbearia')
    }

    tenantId = result.tenant_id
  } else {
    // For admins (owners), the trigger handle_owner_tenant_setup creates the tenant
    // Wait a bit more for it to complete
    await new Promise(resolve => setTimeout(resolve, 500))
    const { data: profile } = await supabase
      .from('profiles')
      .select('tenant_id')
      .eq('id', data.user.id)
      .single()
    tenantId = profile?.tenant_id || undefined
  }

  return {
    id: data.user.id,
    name,
    phone: phone || '',
    email,
    role,
    initials: getInitials(name),
    tenantId,
    birthday: birthday || undefined,
  }
}

export async function resetPassword(email: string): Promise<void> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/reset-password`,
  })
  if (error) throw new Error(error.message)
}

export async function updateProfile(data: {
  full_name?: string
  phone?: string
  birthday?: string
  avatar_url?: string
}): Promise<void> {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { error } = await supabase
    .from('profiles')
    .update(data)
    .eq('id', user.id)

  if (error) throw new Error(error.message)
}
