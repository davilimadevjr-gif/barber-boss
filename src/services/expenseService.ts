import { supabase } from '@/integrations/supabase/client'
import { getTenantId } from '@/lib/supabaseHelpers'
import type { Expense } from '@/types'

function mapExpense(row: Record<string, unknown>): Expense {
  return {
    id: row.id as string,
    name: row.name as string,
    value: Number(row.value),
    date: new Date(row.expense_date as string),
    category: (row.category as string) as 'fixa' | 'variavel',
    description: (row.description as string) || '',
  }
}

export async function getExpenses(dateFrom?: string, dateTo?: string): Promise<Expense[]> {
  const tenantId = await getTenantId()
  let query = supabase
    .from('expenses')
    .select('*')
    .eq('tenant_id', tenantId)
    .order('expense_date', { ascending: false })

  if (dateFrom) query = query.gte('expense_date', dateFrom)
  if (dateTo) query = query.lte('expense_date', dateTo)

  const { data, error } = await query
  if (error) throw new Error(error.message)
  return (data || []).map(mapExpense)
}

export async function createExpense(expense: Omit<Expense, 'id'>): Promise<Expense> {
  const tenantId = await getTenantId()
  const { data, error } = await supabase
    .from('expenses')
    .insert({
      tenant_id: tenantId,
      name: expense.name,
      value: expense.value,
      expense_date: expense.date instanceof Date
        ? expense.date.toISOString().split('T')[0]
        : expense.date,
      category: expense.category,
      description: expense.description || '',
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapExpense(data)
}

export async function updateExpense(id: string, updates: Partial<Expense>): Promise<Expense> {
  const update: Record<string, unknown> = {}
  if (updates.name !== undefined) update.name = updates.name
  if (updates.value !== undefined) update.value = updates.value
  if (updates.date !== undefined) {
    update.expense_date = updates.date instanceof Date
      ? updates.date.toISOString().split('T')[0]
      : updates.date
  }
  if (updates.category !== undefined) update.category = updates.category
  if (updates.description !== undefined) update.description = updates.description

  const { data, error } = await supabase
    .from('expenses')
    .update(update)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return mapExpense(data)
}

export async function deleteExpense(id: string): Promise<void> {
  const { error } = await supabase
    .from('expenses')
    .delete()
    .eq('id', id)

  if (error) throw new Error(error.message)
}
