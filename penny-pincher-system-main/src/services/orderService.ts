import type { Order, OrderItem } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockOrders: Order[] = []

export async function createOrder(data: {
  clientId: string
  items: OrderItem[]
  total: number
  deliveryType: 'pickup' | 'delivery'
}): Promise<Order> {
  await delay()
  const order: Order = {
    id: String(Date.now()),
    clientId: data.clientId,
    items: data.items,
    total: data.total,
    status: 'awaiting_payment',
    deliveryType: data.deliveryType,
    createdAt: new Date().toISOString(),
  }
  mockOrders.push(order)
  return { ...order }
}

export async function getOrdersByClient(clientId: string): Promise<Order[]> {
  await delay()
  return mockOrders.filter(o => o.clientId === clientId).map(o => ({ ...o }))
}

export async function updateOrderStatus(orderId: string, status: Order['status']): Promise<Order> {
  await delay()
  const order = mockOrders.find(o => o.id === orderId)
  if (!order) throw new Error('Pedido não encontrado')
  order.status = status
  return { ...order }
}

export async function getOrders(): Promise<Order[]> {
  await delay()
  return mockOrders.map(o => ({ ...o }))
}
