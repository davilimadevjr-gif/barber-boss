import type { Product } from '@/types'

const DELAY = 400
const delay = () => new Promise(resolve => setTimeout(resolve, DELAY))

const mockProducts: Product[] = []

export async function getProducts(): Promise<Product[]> {
  await delay()
  return mockProducts.map(p => ({ ...p }))
}

export async function getProductById(id: string): Promise<Product | undefined> {
  await delay()
  const product = mockProducts.find(p => p.id === id)
  return product ? { ...product } : undefined
}

export async function getCategories(): Promise<string[]> {
  await delay()
  return [...new Set(mockProducts.map(p => p.category))]
}

export async function createProduct(data: Omit<Product, 'id'>): Promise<Product> {
  await delay()
  const product: Product = { ...data, id: String(Date.now()) }
  mockProducts.push(product)
  return { ...product }
}

export async function updateProduct(id: string, data: Partial<Product>): Promise<Product> {
  await delay()
  const index = mockProducts.findIndex(p => p.id === id)
  if (index === -1) throw new Error('Produto não encontrado')
  Object.assign(mockProducts[index], data)
  return { ...mockProducts[index] }
}

export async function deleteProduct(id: string): Promise<void> {
  await delay()
  const index = mockProducts.findIndex(p => p.id === id)
  if (index !== -1) mockProducts.splice(index, 1)
}
