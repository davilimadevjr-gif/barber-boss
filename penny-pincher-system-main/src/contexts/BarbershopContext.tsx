import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react'
import type { BarbershopSettings } from '@/types'
import * as barbershopService from '@/services/barbershopService'

interface BarbershopContextType {
  settings: BarbershopSettings | null
  isLoading: boolean
  error: string | null
  refresh: () => void
  updateSettings: (data: Partial<BarbershopSettings>) => Promise<void>
}

const BarbershopContext = createContext<BarbershopContextType | null>(null)

export function BarbershopProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<BarbershopSettings | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const loadSettings = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await barbershopService.getBarbershopInfo()
      setSettings(data)
    } catch {
      setError('Erro ao carregar dados da barbearia')
    } finally {
      setIsLoading(false)
    }
  }

  const updateSettings = useCallback(async (data: Partial<BarbershopSettings>) => {
    try {
      const updated = await barbershopService.updateBarbershopInfo(data)
      setSettings(updated)
    } catch {
      throw new Error('Erro ao salvar configurações')
    }
  }, [])

  useEffect(() => {
    loadSettings()
  }, [])

  return (
    <BarbershopContext.Provider value={{ settings, isLoading, error, refresh: loadSettings, updateSettings }}>
      {children}
    </BarbershopContext.Provider>
  )
}

export function useBarbershop() {
  const ctx = useContext(BarbershopContext)
  if (!ctx) throw new Error('useBarbershop must be used within BarbershopProvider')
  return ctx
}
