import type { Barber } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockBarbers: Barber[] = [
  { id: '1', name: 'Rafael Barbosa', initials: 'RB', role: 'Barbeiro Senior', phone: '(11) 99876-5432', email: 'rafael@email.com', specialties: ['Corte Degradê', 'Barba'], rating: 4.9, reviews: 234, appointments: 142, status: 'ativo' },
  { id: '2', name: 'Lucas Mendes', initials: 'LM', role: 'Barbeiro', phone: '(11) 98765-4321', email: 'lucas@email.com', specialties: ['Platinado', 'Corte Social'], rating: 4.8, reviews: 189, appointments: 98, status: 'ativo' },
  { id: '3', name: 'André Silva', initials: 'AS', role: 'Barbeiro Junior', phone: '(11) 97654-3210', email: 'andre@email.com', specialties: ['Corte', 'Barba'], rating: 4.7, reviews: 156, appointments: 56, status: 'ativo' },
  { id: '4', name: 'Thiago Costa', initials: 'TC', role: 'Barbeiro', phone: '(11) 96543-2109', email: 'thiago@email.com', specialties: ['Corte Degradê'], rating: 4.3, reviews: 45, appointments: 23, status: 'inativo' },
]

export async function getBarbers(): Promise<Barber[]> {
  await delay()
  return mockBarbers.map(b => ({ ...b }))
}

export async function getBarberById(id: string): Promise<Barber | undefined> {
  await delay()
  const barber = mockBarbers.find(b => b.id === id)
  return barber ? { ...barber } : undefined
}

export async function createBarber(data: Omit<Barber, 'id' | 'rating' | 'reviews' | 'appointments'>): Promise<Barber> {
  await delay()
  const newBarber: Barber = {
    ...data,
    id: String(Date.now()),
    rating: 0,
    reviews: 0,
    appointments: 0,
  }
  mockBarbers.push(newBarber)
  return { ...newBarber }
}

export async function updateBarber(id: string, data: Partial<Barber>): Promise<Barber> {
  await delay()
  const index = mockBarbers.findIndex(b => b.id === id)
  if (index === -1) throw new Error('Barbeiro não encontrado')
  Object.assign(mockBarbers[index], data)
  return { ...mockBarbers[index] }
}

export async function deleteBarber(id: string): Promise<void> {
  await delay()
  const index = mockBarbers.findIndex(b => b.id === id)
  if (index !== -1) mockBarbers.splice(index, 1)
}

export async function getBarberNames(): Promise<string[]> {
  await delay()
  return mockBarbers.filter(b => b.status === 'ativo').map(b => b.name.split(' ')[0])
}
