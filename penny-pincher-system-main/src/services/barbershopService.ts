import type { BarbershopSettings, DayHours } from '@/types'
import bannerImg1 from '@/assets/barbershop-banner-1.jpg'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockSettings: BarbershopSettings = {
  name: 'Barbearia Premium',
  slogan: 'ESTILO E PRECISÃO EM CADA DETALHE',
  address: 'Rua Augusta, 1200 — São Paulo, SP',
  phone: '(11) 99999-8888',
  whatsapp: '(11) 99999-8888',
  email: 'contato@barbearipremium.com',
  instagram: '@barbeariapremium',
  website: 'www.barbeariapremium.com.br',
  description: 'Barbearia Premium é referência em cortes masculinos na região da Augusta. Ambiente clássico com atendimento premium.',
  openTime: '08:00',
  closeTime: '20:00',
  primaryColor: '#D4A017',
  storeEnabled: false,
  isOpen: true,
  showWebsite: true,
  photos: [],
  bannerImages: [
    bannerImg1,
    'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=800&h=400&fit=crop',
    'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=800&h=400&fit=crop',
  ],
}

const mockHours: DayHours[] = [
  { day: 'Segunda-feira', short: 'Seg', open: '08:00', close: '19:00', breakStart: '12:00', breakEnd: '13:00', hasBreak: true, active: true },
  { day: 'Terça-feira', short: 'Ter', open: '08:00', close: '19:00', breakStart: '12:00', breakEnd: '13:00', hasBreak: true, active: true },
  { day: 'Quarta-feira', short: 'Qua', open: '08:00', close: '19:00', breakStart: '12:00', breakEnd: '13:00', hasBreak: true, active: true },
  { day: 'Quinta-feira', short: 'Qui', open: '08:00', close: '19:00', breakStart: '12:00', breakEnd: '13:00', hasBreak: true, active: true },
  { day: 'Sexta-feira', short: 'Sex', open: '08:00', close: '20:00', breakStart: '12:00', breakEnd: '13:00', hasBreak: true, active: true },
  { day: 'Sábado', short: 'Sáb', open: '08:00', close: '17:00', breakStart: '', breakEnd: '', hasBreak: false, active: true },
  { day: 'Domingo', short: 'Dom', open: '', close: '', breakStart: '', breakEnd: '', hasBreak: false, active: false },
]

const mockPaymentMethods = [
  { name: 'Dinheiro', enabled: true },
  { name: 'PIX', enabled: true },
  { name: 'Cartão de Crédito', enabled: true },
  { name: 'Cartão de Débito', enabled: true },
  { name: 'Vale Refeição', enabled: false },
]

export async function getBarbershopInfo(): Promise<BarbershopSettings> {
  await delay()
  return { ...mockSettings }
}

export async function getBannerImages(): Promise<string[]> {
  await delay()
  return [...mockSettings.bannerImages]
}

export async function getOperatingHours(): Promise<DayHours[]> {
  await delay()
  return mockHours.map(h => ({ ...h }))
}

export async function getPaymentMethods(): Promise<{ name: string; enabled: boolean }[]> {
  await delay()
  return mockPaymentMethods.map(m => ({ ...m }))
}

export async function updateBarbershopInfo(data: Partial<BarbershopSettings>): Promise<BarbershopSettings> {
  await delay()
  Object.assign(mockSettings, data)
  return { ...mockSettings }
}

export async function updateOperatingHours(hours: DayHours[]): Promise<DayHours[]> {
  await delay()
  return hours.map(h => ({ ...h }))
}
