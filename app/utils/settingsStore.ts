import { supabase } from './supabaseClient'
import { supabaseAdmin } from './supabaseAdmin'

/** Reads a single key from the Setting table. */
export async function getSettingValue(key: string): Promise<string | null> {
  const { data, error } = await supabase
    .from('Setting')
    .select('value')
    .eq('key', key)
    .maybeSingle()

  if (error || !data) return null
  return data.value
}

/** Reads multiple keys from the Setting table in a single query. */
export async function getSettingValues(keys: string[]): Promise<Record<string, string>> {
  const { data, error } = await supabase
    .from('Setting')
    .select('key, value')
    .in('key', keys)

  if (error || !data) return {}
  return Object.fromEntries(data.map((row) => [row.key, row.value ?? '']))
}

/** Atomically upserts one or more Setting rows in a single DB round-trip. */
export async function upsertSettings(
  entries: Array<{ key: string; value: string }>
): Promise<{ error: string | null }> {
  const now = new Date().toISOString()
  const payload = entries.map((e) => ({ key: e.key, value: e.value, updated_at: now }))

  const { error } = await supabaseAdmin
    .from('Setting')
    .upsert(payload, { onConflict: 'key' })

  return { error: error ? error.message : null }
}
