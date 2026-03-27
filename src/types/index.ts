// Central type definitions for the BarberBoss system

export interface User {
  id: string
  name: string
  phone: string
  email?: string
  role: 'admin' | 'cliente' | 'barber'
  avatar?: string
  initials?: string
  tenantId?: string
  birthday?: string
}

export interface Profile {
  id: string
  tenant_id: string | null
  full_name: string
  phone: string
  email: string | null
  role: 'owner' | 'barber' | 'cliente'
  avatar_url: string | null
  birthday: string | null
  created_at: string
  updated_at: string
}

export interface BarberSchedule {
  day: string
  short: string
  open: string
  close: string
  breakStart: string
  breakEnd: string
  hasBreak: boolean
  active: boolean
}

export interface Barber {
  id: string
  name: string
  photo?: string
  initials: string
  role: string
  phone: string
  email: string
  specialties: string[]
  rating: number
  reviews: number
  appointments: number
  status: 'ativo' | 'inativo'
  commissionRate?: number
  schedule?: BarberSchedule[]
}

export interface Service {
  id: string
  name: string
  duration: number
  price: number
  description?: string
  popular?: boolean
  active: boolean
  photo?: string
}

export interface Appointment {
  id: string
  clientId: string
  clientName: string
  barberId: string
  barberName: string
  serviceId: string
  serviceName: string
  date: string
  time: string
  duration: number
  status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'in_progress' | 'no_show'
  value: number
  paymentMethod?: PaymentMethod
}

export type PaymentMethod = 'PIX' | 'Cartão Crédito' | 'Cartão Débito' | 'Dinheiro'

export interface Client {
  id: string
  name: string
  phone: string
  email?: string
  lastVisit: string
  visits: number
  totalSpent: number
  risk: 'green' | 'yellow' | 'red'
  birthday: string
  initials: string
}

export interface Product {
  id: string
  name: string
  description: string
  price: number
  stock: number
  category: string
  images: string[]
  active: boolean
}

export interface Order {
  id: string
  clientId: string
  items: OrderItem[]
  total: number
  status: 'awaiting_payment' | 'paid' | 'preparing' | 'ready' | 'delivered' | 'cancelled'
  deliveryType: 'pickup' | 'delivery'
  createdAt: string
}

export interface OrderItem {
  productId: string
  quantity: number
  priceAtTime: number
}

export interface BarbershopSettings {
  name: string
  slogan: string
  address: string
  phone: string
  whatsapp: string
  email: string
  instagram: string
  website: string
  description: string
  openTime: string
  closeTime: string
  primaryColor: string
  storeEnabled: boolean
  isOpen: boolean
  showWebsite: boolean
  logo?: string
  photos: string[]
  bannerImages: string[]
}

export interface DayHours {
  day: string
  short: string
  open: string
  close: string
  breakStart: string
  breakEnd: string
  hasBreak: boolean
  active: boolean
}

export interface Expense {
  id: string
  name: string
  value: number
  date: Date
  category: 'fixa' | 'variavel'
  description: string
}

export interface CompletedAppointment {
  id: string
  date: Date
  client: string
  service: string
  barber: string
  value: number
  paymentMethod: PaymentMethod
}

export interface ChartPoint {
  label: string
  agendamentos: number
  faturamento: number
}

export interface CashFlowPoint {
  label: string
  receita: number
  despesa: number
}

export interface DateRange {
  from: Date
  to: Date
}

export interface CutHistoryItem {
  id: string
  date: string
  serviceName: string
  barberName: string
  value: number
  status: string
}
