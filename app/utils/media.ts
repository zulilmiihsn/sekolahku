/**
 * Shared media URL normalization helpers for Supabase columns that may
 * store either a single TEXT URL or a TEXT[] array across legacy schemas.
 */
export function normalizeMediaUrl(value: string | string[] | null | undefined): string {
  if (Array.isArray(value)) return value[0] || ''
  return value || ''
}
