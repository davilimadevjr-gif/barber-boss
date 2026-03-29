import type { User } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockUsers: Record<string, User> = {
  admin: {
    id: 'u1',
    name: 'João Mendes',
    phone: '(11) 99999-0000',
    email: 'joao@barbeariapremium.com',
    role: 'admin',
    initials: 'JM',
  },
  cliente: {
    id: 'u2',
    name: 'Carlos Silva',
    phone: '(11) 99876-5432',
    email: 'carlos@email.com',
    role: 'cliente',
    initials: 'CS',
  },
}

export async function signIn(email: string, password: string, role: 'admin' | 'cliente'): Promise<User> {
  await delay()
  // In production: validate credentials via Supabase
  return { ...mockUsers[role] }
}

export async function signOut(): Promise<void> {
  await delay()
  // In production: call supabase.auth.signOut()
}

export async function getCurrentUser(): Promise<User | null> {
  await delay()
  // In production: check supabase.auth.getUser()
  return null
}

export async function signUp(email: string, password: string, name: string, role: 'admin' | 'cliente'): Promise<User> {
  await delay()
  return {
    id: String(Date.now()),
    name,
    phone: '',
    email,
    role,
    initials: name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2),
  }
}

export async function resetPassword(email: string): Promise<void> {
  await delay()
  // In production: call supabase.auth.resetPasswordForEmail()
}
