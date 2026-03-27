import { supabase } from '@/integrations/supabase/client'

let cachedTenantId: string | null = null

/**
 * Returns the current user's tenant_id (cached for performance).
 * Resets on logout.
 */
export async function getTenantId(): Promise<string> {
  if (cachedTenantId) return cachedTenantId

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Não autenticado')

  const { data, error } = await supabase
    .from('profiles')
    .select('tenant_id')
    .eq('id', user.id)
    .single()

  if (error || !data?.tenant_id) throw new Error('Tenant não encontrado')
  cachedTenantId = data.tenant_id
  return cachedTenantId
}

export function clearTenantCache() {
  cachedTenantId = null
}

export function setTenantCache(id: string) {
  cachedTenantId = id
}

/**
 * Get the Supabase Storage public URL for a file
 */
export function getStorageUrl(bucket: string, path: string): string {
  const { data } = supabase.storage.from(bucket).getPublicUrl(path)
  return data.publicUrl
}

/**
 * Upload a file to Supabase Storage and return the public URL
 */
export async function uploadFile(
  bucket: string,
  filePath: string,
  file: File
): Promise<string> {
  const { error } = await supabase.storage.from(bucket).upload(filePath, file, {
    cacheControl: '3600',
    upsert: true,
  })
  if (error) throw error
  return getStorageUrl(bucket, filePath)
}
