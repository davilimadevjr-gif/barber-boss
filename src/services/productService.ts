import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Product } from '@/types'

function mapProduct(row: Record<string, unknown>): Product {
  return {
    id: row.id as string,
    name: row.name as string,
    description: (row.description as string) || '',
    price: Number(row.price),
    stock: Number(row.stock) || 0,
    category: (row.category as string) || '',
    images: (row.images as string[]) || [],
    active: (row.is_active as boolean) ?? true,
  }
}

export async function getProducts(): Promise<Product[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('name')

  if (error) throw new Error(error.message)
  return (data || []).map(mapProduct)
}

export async function getProduct(id: string): Promise<Product> {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (error || !data) throw new Error('Produto não encontrado')
  return mapProduct(data)
}

export async function createProduct(product: Omit<Product, 'id'>): Promise<Product> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('products')
    .insert({
      tenant_id: tenantId,
      name: product.name,
      description: product.description || '',
      price: product.price,
      stock: product.stock || 0,
      category: product.category || '',
      images: product.images || [],
      is_active: product.active ?? true,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapProduct(data)
}

export async function updateProduct(id: string, updates: Partial<Product>): Promise<Product> {
  const update: Record<string, unknown> = {}
  if (updates.name !== undefined) update.name = updates.name
  if (updates.description !== undefined) update.description = updates.description
  if (updates.price !== undefined) update.price = updates.price
  if (updates.stock !== undefined) update.stock = updates.stock
  if (updates.category !== undefined) update.category = updates.category
  if (updates.images !== undefined) update.images = updates.images
  if (updates.active !== undefined) update.is_active = updates.active

  const { data, error } = await supabase
    .from('products')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapProduct(data)
}

export async function deleteProduct(id: string): Promise<void> {
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}

export async function getCategories(): Promise<string[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('products')
    .select('category')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .not('category', 'eq', '')

  if (error) throw new Error(error.message)
  const cats = new Set((data || []).map(p => p.category).filter(Boolean))
  return Array.from(cats) as string[]
}

export async function getActiveProducts(): Promise<Product[]> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('tenant_id', tenantId)
    .eq('is_active', true)
    .gt('stock', 0)
    .order('name')

  if (error) throw new Error(error.message)
  return (data || []).map(mapProduct)
}
