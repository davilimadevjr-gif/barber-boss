import type { Appointment } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockAppointments: Appointment[] = [
  { id: '1', clientId: 'c1', clientName: 'Carlos Silva', barberId: 'b1', barberName: 'Rafael', serviceId: 's4', serviceName: 'Corte + Barba', date: '2026-03-25', time: '09:00', duration: 60, status: 'completed', value: 65, paymentMethod: 'PIX' },
  { id: '2', clientId: 'c2', clientName: 'Pedro Santos', barberId: 'b2', barberName: 'Lucas', serviceId: 's1', serviceName: 'Corte Degradê', date: '2026-03-25', time: '10:00', duration: 40, status: 'completed', value: 45 },
  { id: '3', clientId: 'c3', clientName: 'André Costa', barberId: 'b1', barberName: 'Rafael', serviceId: 's3', serviceName: 'Barba', date: '2026-03-25', time: '11:00', duration: 25, status: 'in_progress', value: 30 },
  { id: '4', clientId: 'c4', clientName: 'Diego Lima', barberId: 'b2', barberName: 'Lucas', serviceId: 's5', serviceName: 'Platinado', date: '2026-03-25', time: '14:00', duration: 90, status: 'pending', value: 120 },
  { id: '5', clientId: 'c5', clientName: 'Felipe Martins', barberId: 'b3', barberName: 'André', serviceId: 's2', serviceName: 'Corte Social', date: '2026-03-25', time: '08:00', duration: 30, status: 'completed', value: 35 },
  { id: '6', clientId: 'c6', clientName: 'Gustavo Reis', barberId: 'b1', barberName: 'Rafael', serviceId: 's1', serviceName: 'Corte Degradê', date: '2026-03-25', time: '15:00', duration: 40, status: 'pending', value: 45 },
]

const mockTimeSlots = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '13:00', '13:30', '14:00', '14:30',
  '15:00', '15:30', '16:00', '16:30', '17:00', '17:30',
]

const mockUnavailableSlots = ['09:00', '10:00', '14:00', '15:30']

const mockDates = [
  { day: 'Seg', date: 24, month: 'Mar', available: true },
  { day: 'Ter', date: 25, month: 'Mar', available: true },
  { day: 'Qua', date: 26, month: 'Mar', available: true },
  { day: 'Qui', date: 27, month: 'Mar', available: true },
  { day: 'Sex', date: 28, month: 'Mar', available: true },
  { day: 'Sáb', date: 29, month: 'Mar', available: true },
  { day: 'Dom', date: 30, month: 'Mar', available: false },
]

export async function getAppointments(): Promise<Appointment[]> {
  await delay()
  return mockAppointments.map(a => ({ ...a }))
}

export async function getAppointmentsByDate(date: string): Promise<Appointment[]> {
  await delay()
  return mockAppointments.filter(a => a.date === date).map(a => ({ ...a }))
}

export async function createAppointment(data: Omit<Appointment, 'id'>): Promise<Appointment> {
  await delay()
  const newApt: Appointment = { ...data, id: String(Date.now()) }
  mockAppointments.push(newApt)
  return { ...newApt }
}

export async function cancelAppointment(id: string): Promise<void> {
  await delay()
  const apt = mockAppointments.find(a => a.id === id)
  if (apt) apt.status = 'cancelled'
}

export async function deleteAppointment(id: string): Promise<void> {
  await delay()
  const index = mockAppointments.findIndex(a => a.id === id)
  if (index !== -1) mockAppointments.splice(index, 1)
}

export async function getAvailableSlots(): Promise<{
  timeSlots: string[]
  unavailable: string[]
  dates: typeof mockDates
}> {
  await delay()
  return {
    timeSlots: [...mockTimeSlots],
    unavailable: [...mockUnavailableSlots],
    dates: mockDates.map(d => ({ ...d })),
  }
}
