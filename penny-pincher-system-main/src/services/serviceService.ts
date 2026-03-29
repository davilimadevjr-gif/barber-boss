import type { Service } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockServices: Service[] = [
  { id: '1', name: 'Corte Degradê', duration: 40, price: 45, description: 'Corte moderno com degradê nas laterais', popular: true, active: true },
  { id: '2', name: 'Corte Social', duration: 30, price: 35, description: 'Corte clássico com tesoura e máquina', popular: false, active: true },
  { id: '3', name: 'Barba Completa', duration: 25, price: 30, description: 'Modelagem de barba com navalha e toalha quente', popular: false, active: true },
  { id: '4', name: 'Corte + Barba', duration: 60, price: 65, description: 'Combo completo corte e barba', popular: true, active: true },
  { id: '5', name: 'Platinado', duration: 90, price: 120, description: 'Descoloração completa com tratamento', popular: false, active: true },
  { id: '6', name: 'Sobrancelha', duration: 10, price: 15, description: 'Design de sobrancelha masculina', popular: false, active: true },
  { id: '7', name: 'Hidratação Capilar', duration: 30, price: 40, description: 'Tratamento de hidratação profunda', popular: false, active: true },
  { id: '8', name: 'Pigmentação', duration: 45, price: 60, description: 'Pigmentação para barba ou cabelo', popular: false, active: false },
]

export async function getServices(): Promise<Service[]> {
  await delay()
  return mockServices.map(s => ({ ...s }))
}

export async function getActiveServices(): Promise<Service[]> {
  await delay()
  return mockServices.filter(s => s.active).map(s => ({ ...s }))
}

export async function getServiceById(id: string): Promise<Service | undefined> {
  await delay()
  const svc = mockServices.find(s => s.id === id)
  return svc ? { ...svc } : undefined
}

export async function createService(data: Omit<Service, 'id'>): Promise<Service> {
  await delay()
  const newService: Service = { ...data, id: String(Date.now()) }
  mockServices.push(newService)
  return { ...newService }
}

export async function updateService(id: string, data: Partial<Service>): Promise<Service> {
  await delay()
  const index = mockServices.findIndex(s => s.id === id)
  if (index === -1) throw new Error('Serviço não encontrado')
  Object.assign(mockServices[index], data)
  return { ...mockServices[index] }
}

export async function deleteService(id: string): Promise<void> {
  await delay()
  const index = mockServices.findIndex(s => s.id === id)
  if (index !== -1) mockServices.splice(index, 1)
}
