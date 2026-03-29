import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { User } from '@/types'
import * as authService from '@/services/authService'

interface AuthContextType {
  user: User | null
  isLoading: boolean
  login: (email: string, password: string, role: 'admin' | 'cliente') => Promise<void>
  logout: () => Promise<void>
  register: (email: string, password: string, name: string, role: 'admin' | 'cliente') => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const login = useCallback(async (email: string, password: string, role: 'admin' | 'cliente') => {
    setIsLoading(true)
    try {
      const u = await authService.signIn(email, password, role)
      setUser(u)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    setIsLoading(true)
    try {
      await authService.signOut()
      setUser(null)
    } finally {
      setIsLoading(false)
    }
  }, [])

  const register = useCallback(async (email: string, password: string, name: string, role: 'admin' | 'cliente') => {
    setIsLoading(true)
    try {
      const u = await authService.signUp(email, password, name, role)
      setUser(u)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
