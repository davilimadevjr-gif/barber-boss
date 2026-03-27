import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { getSettings, updateSettings as updateSettingsService } from '@/services/barbershopService'
import type { BarbershopSettings } from '@/types'

const defaultSettings: BarbershopSettings = {
  name: 'Minha Barbearia',
  slogan: '',
  address: '',
  phone: '',
  whatsapp: '',
  email: '',
  instagram: '',
  website: '',
  description: '',
  openTime: '08:00',
  closeTime: '20:00',
  primaryColor: '#D4A017',
  storeEnabled: false,
  isOpen: true,
  showWebsite: true,
  photos: [],
  bannerImages: [],
}

interface BarbershopContextType {
  settings: BarbershopSettings
  isLoading: boolean
  updateSettings: (updates: Partial<BarbershopSettings>) => Promise<void>
  refreshSettings: () => Promise<void>
}

const BarbershopContext = createContext<BarbershopContextType | undefined>(undefined)

export function BarbershopProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [settings, setSettings] = useState<BarbershopSettings>(defaultSettings)
  const [isLoading, setIsLoading] = useState(true)

  const refreshSettings = useCallback(async () => {
    if (!user?.tenantId) {
      setSettings(defaultSettings)
      setIsLoading(false)
      return
    }

    try {
      setIsLoading(true)
      const data = await getSettings()
      setSettings(data)
    } catch (err) {
      console.error('Erro ao carregar configurações:', err)
    } finally {
      setIsLoading(false)
    }
  }, [user?.tenantId])

  useEffect(() => {
    refreshSettings()
  }, [refreshSettings])

  const handleUpdateSettings = useCallback(async (updates: Partial<BarbershopSettings>) => {
    try {
      const updated = await updateSettingsService(updates)
      setSettings(updated)
    } catch (err) {
      console.error('Erro ao atualizar configurações:', err)
      throw err
    }
  }, [])

  return (
    <BarbershopContext.Provider value={{ settings, isLoading, updateSettings: handleUpdateSettings, refreshSettings }}>
      {children}
    </BarbershopContext.Provider>
  )
}

export function useBarbershop(): BarbershopContextType {
  const ctx = useContext(BarbershopContext)
  if (!ctx) throw new Error('useBarbershop deve ser usado dentro de BarbershopProvider')
  return ctx
}
