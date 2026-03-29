import type { Client } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockClients: Client[] = [
  { id: 'c1', name: 'Carlos Silva', phone: '(11) 99876-5432', lastVisit: '20 Mar 2026', visits: 24, totalSpent: 1800, risk: 'green', birthday: '15 Abr', initials: 'CS' },
  { id: 'c2', name: 'Marcos Oliveira', phone: '(11) 98765-4321', lastVisit: '18 Mar 2026', visits: 18, totalSpent: 1350, risk: 'green', birthday: '22 Jun', initials: 'MO' },
  { id: 'c3', name: 'Pedro Santos', phone: '(11) 97654-3210', lastVisit: '25 Fev 2026', visits: 12, totalSpent: 900, risk: 'yellow', birthday: '08 Mar', initials: 'PS' },
  { id: 'c4', name: 'André Costa', phone: '(11) 96543-2109', lastVisit: '10 Fev 2026', visits: 8, totalSpent: 600, risk: 'red', birthday: '30 Dez', initials: 'AC' },
  { id: 'c5', name: 'Bruno Ferreira', phone: '(11) 95432-1098', lastVisit: '22 Mar 2026', visits: 32, totalSpent: 2400, risk: 'green', birthday: '24 Mar', initials: 'BF' },
  { id: 'c6', name: 'Diego Lima', phone: '(11) 94321-0987', lastVisit: '05 Fev 2026', visits: 6, totalSpent: 450, risk: 'red', birthday: '11 Set', initials: 'DL' },
  { id: 'c7', name: 'Felipe Martins', phone: '(11) 93210-9876', lastVisit: '15 Mar 2026', visits: 15, totalSpent: 1125, risk: 'green', birthday: '03 Nov', initials: 'FM' },
  { id: 'c8', name: 'Gustavo Reis', phone: '(11) 92109-8765', lastVisit: '01 Mar 2026', visits: 10, totalSpent: 750, risk: 'yellow', birthday: '19 Jul', initials: 'GR' },
]

export async function getClients(): Promise<Client[]> {
  await delay()
  return mockClients.map(c => ({ ...c }))
}

export async function getClientById(id: string): Promise<Client | undefined> {
  await delay()
  const client = mockClients.find(c => c.id === id)
  return client ? { ...client } : undefined
}

export async function getRiskClients(): Promise<Client[]> {
  await delay()
  return mockClients.filter(c => c.risk === 'red' || c.risk === 'yellow').map(c => ({ ...c }))
}

export async function getBirthdayClients(month: string): Promise<Client[]> {
  await delay()
  return mockClients.filter(c => c.birthday.includes(month)).map(c => ({ ...c }))
}

export async function sendMessage(clientId: string, message: string): Promise<void> {
  await delay()
  // Will connect to backend messaging service
}
