/**
 * Helpers for PPDB registration codes, status labels, and CSV export
 * with spreadsheet formula-injection neutralization.
 */
export const PENDAFTARAN_STATUSES = ['pending', 'diproses', 'diterima', 'ditolak'] as const
export type PendaftaranStatus = (typeof PENDAFTARAN_STATUSES)[number]

export function formatRegistrationCode(id: number, createdAt?: string | null): string {
  const year = createdAt ? new Date(createdAt).getFullYear() : new Date().getFullYear()
  const safeYear = Number.isFinite(year) ? year : new Date().getFullYear()
  return `PPDB-${safeYear}-${String(id).padStart(4, '0')}`
}

export function parseRegistrationCode(code: string): number | null {
  const match = /^PPDB-\d{4}-(\d{1,10})$/i.exec(code.trim())
  if (!match) return null
  const id = Number.parseInt(match[1], 10)
  return Number.isFinite(id) && id > 0 ? id : null
}

/** Neutralizes spreadsheet formula prefixes (=, +, -, @, tab, CR) and quotes CSV cells safely. */
export function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value)
  const neutralized = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw
  return `"${neutralized.replace(/"/g, '""')}"`
}
