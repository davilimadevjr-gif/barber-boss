import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Order, OrderItem } from '@/types'

function mapOrder(row: Record<string, unknown>, items: OrderItem[] = []): Order {
  return {
    id: row.id as string,
    clientId: row.client_id as string,
    items,
    total: Number(row.total),
    status: (row.status as Order['status']) || 'awaiting_payment',
    deliveryType: (row.delivery_type as Order['deliveryType']) || 'pickup',
    createdAt: (row.created_at as string) || '',
  }
}

export async function getOrders(): Promise<Order[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(product_id, quantity, price_at_time)
    `)
    .eq('tenant_id', tenantId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []).map(row => {
    const rawItems = (row.order_items || []) as Record<string, unknown>[]
    const items: OrderItem[] = rawItems.map(i => ({
      productId: i.product_id as string,
      quantity: Number(i.quantity),
      priceAtTime: Number(i.price_at_time),
    }))
    return mapOrder(row, items)
  })
}

export async function getOrder(id: string): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(product_id, quantity, price_at_time)
    `)
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Pedido não encontrado')

  const rawItems = (data.order_items || []) as Record<string, unknown>[]
  const items: OrderItem[] = rawItems.map(i => ({
    productId: i.product_id as string,
    quantity: Number(i.quantity),
    priceAtTime: Number(i.price_at_time),
  }))

  return mapOrder(data, items)
}

export async function createOrder(order: {
  clientId: string
  items: OrderItem[]
  total: number
  deliveryType: 'pickup' | 'delivery'
  deliveryAddress?: string
  notes?: string
}): Promise<Order> {
  const tenantId = await getTenantId()

  // Create the order
  const { data: orderData, error: orderError } = await supabase
    .from('orders')
    .insert({
      tenant_id: tenantId,
      client_id: order.clientId,
      total: order.total,
      delivery_type: order.deliveryType,
      delivery_address: order.deliveryAddress || '',
      notes: order.notes || '',
      status: 'awaiting_payment',
    })
    .select()
    .single()

  if (orderError) throw new Error(orderError.message)

  // Create order items
  const { error: itemsError } = await supabase
    .from('order_items')
    .insert(
      order.items.map(item => ({
        order_id: orderData.id,
        product_id: item.productId,
        quantity: item.quantity,
        price_at_time: item.priceAtTime,
      }))
    )

  if (itemsError) throw new Error(itemsError.message)

  return mapOrder(orderData, order.items)
}

export async function updateOrderStatus(id: string, status: Order['status']): Promise<Order> {
  const { data, error } = await supabase
    .from('orders')
    .update({ status })
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapOrder(data)
}

export async function getOrdersByClient(clientId: string): Promise<Order[]> {
  const { data, error } = await supabase
    .from('orders')
    .select(`
      *,
      order_items(product_id, quantity, price_at_time)
    `)
    .eq('client_id', clientId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return (data || []).map(row => {
    const rawItems = (row.order_items || []) as Record<string, unknown>[]
    const items: OrderItem[] = rawItems.map(i => ({
      productId: i.product_id as string,
      quantity: Number(i.quantity),
      priceAtTime: Number(i.price_at_time),
    }))
    return mapOrder(row, items)
  })
}
