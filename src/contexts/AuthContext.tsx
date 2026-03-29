import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '@/integrations/supabase/client'
import { signIn, signOut as authSignOut, getCurrentUser, signUp } from '@/services/authService'
import { setTenantCache, clearTenantCache } from '@/lib/supabaseHelpers'
import type { User } from '@/types'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string, role: 'admin' | 'cliente') => Promise<void>
  logout: () => Promise<void>
  register: (
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'cliente',
    phone?: string,
    birthday?: string,
    barbershopSlug?: string
  ) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  // Load user on mount + listen for auth changes
  useEffect(() => {
    let mounted = true

    async function loadUser() {
      try {
        const currentUser = await getCurrentUser()
        if (mounted) {
          setUser(currentUser)
          if (currentUser?.tenantId) {
            setTenantCache(currentUser.tenantId)
          }
        }
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setIsLoading(false)
      }
    }

    loadUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') {
        if (mounted) {
          setUser(null)
          clearTenantCache()
        }
      } else if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        clearTenantCache();
        const currentUser = await getCurrentUser()
        if (mounted) {
          setUser(currentUser)
          if (currentUser?.tenantId) {
            setTenantCache(currentUser.tenantId)
          }
        }
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  const login = useCallback(async (email: string, password: string, role: 'admin' | 'cliente') => {
    const loggedUser = await signIn(email, password, role)
    setUser(loggedUser)
    if (loggedUser.tenantId) setTenantCache(loggedUser.tenantId)
  }, [])

  const logout = useCallback(async () => {
    await authSignOut()
    setUser(null)
    clearTenantCache()
  }, [])

  const register = useCallback(async (
    email: string,
    password: string,
    name: string,
    role: 'admin' | 'cliente',
    phone?: string,
    birthday?: string,
    barbershopSlug?: string
  ) => {
    const newUser = await signUp(email, password, name, role, phone, birthday, barbershopSlug)
    setUser(newUser)
    if (newUser.tenantId) setTenantCache(newUser.tenantId)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
