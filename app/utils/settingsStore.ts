/**
 * Key/value persistence for site settings (site name, contact info,
 * counters) backed by the settings table. Reads prefer the public
 * client; writes go through the service-role client on the server.
 */
import { supabaseAdmin } from './supabaseAdmin'
import { supabase } from './supabaseClient'

/**
 * Canonical database keys for the Setting table. Callers must reference
 * these constants instead of repeating magic strings, so a key rename
 * happens in exactly one place.
 */
export const SETTING_KEYS = {
  siteName: 'site_name',
  deskripsi: 'deskripsi',
  jumlahSiswa: 'jumlah_siswa',
  jumlahGuru: 'jumlah_guru',
  jumlahStaff: 'jumlah_staff',
  kategoriGuru: 'kategori_guru',
  faqList: 'faq_list',
  identitasSekolah: 'identitas_sekolah',
} as const

/** Canonical database keys for the kontak settings group. */
export const KONTAK_SETTING_KEYS = {
  alamat: 'alamat',
  email: 'email_kontak',
  telepon: 'telepon',
  lat: 'lat_sekolah',
  lng: 'lng_sekolah',
  fax: 'fax',
  website: 'website',
  jamOperasional: 'jam_operasional',
  mediaSosial: 'media_sosial',
} as const

/** The subset of kontak keys the public site displays. */
export const KONTAK_PUBLIC_KEYS: SettingKey[] = [
  KONTAK_SETTING_KEYS.alamat,
  KONTAK_SETTING_KEYS.email,
  KONTAK_SETTING_KEYS.telepon,
  KONTAK_SETTING_KEYS.lat,
  KONTAK_SETTING_KEYS.lng,
]

export type SettingKey =
  | (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS]
  | (typeof KONTAK_SETTING_KEYS)[keyof typeof KONTAK_SETTING_KEYS]

/** Reads a single Setting row, exposing DB errors explicitly so API routes never cache fallbacks. */
export async function getSettingValueResult(
  key: SettingKey
): Promise<{ value: string | null; error: string | null }> {
  const { data, error } = await supabase
    .from('Setting')
    .select('value')
    .eq('key', key)
    .maybeSingle()

  if (error) return { value: null, error: error.message }
  return { value: data?.value ?? null, error: null }
}

/** Reads multiple Setting rows, exposing DB errors explicitly so API routes never cache fallbacks. */
export async function getSettingValuesResult(
  keys: SettingKey[]
): Promise<{ values: Record<string, string>; error: string | null }> {
  const { data, error } = await supabase.from('Setting').select('key, value').in('key', keys)

  if (error) return { values: {}, error: error.message }
  return {
    values: Object.fromEntries((data || []).map((row) => [row.key, row.value ?? ''])),
    error: null,
  }
}

/** Reads a single key from the Setting table. */
export async function getSettingValue(key: SettingKey): Promise<string | null> {
  const { value } = await getSettingValueResult(key)
  return value
}

/** Reads multiple keys from the Setting table in a single query. */
export async function getSettingValues(keys: SettingKey[]): Promise<Record<string, string>> {
  const { values } = await getSettingValuesResult(keys)
  return values
}

/** Atomically upserts one or more Setting rows in a single DB round-trip. */
export async function upsertSettings(
  entries: Array<{ key: SettingKey; value: string }>
): Promise<{ error: string | null }> {
  const now = new Date().toISOString()
  const payload = entries.map((e) => ({ key: e.key, value: e.value, updated_at: now }))

  const { error } = await supabaseAdmin.from('Setting').upsert(payload, { onConflict: 'key' })

  return { error: error ? error.message : null }
}
