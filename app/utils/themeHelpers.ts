export interface SchoolThemePalette {
  primary: string
  accent: string
  dark: string
}

export interface ThemePreset extends SchoolThemePalette {
  id: string
  label: string
}

export const DEFAULT_THEME: SchoolThemePalette = {
  primary: '#005a9c',
  accent: '#0284c7',
  dark: '#081c2e',
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'biru-pendidikan',
    label: 'Biru Pendidikan (Default)',
    primary: '#005a9c',
    accent: '#0284c7',
    dark: '#081c2e',
  },
  {
    id: 'hijau-madrasah',
    label: 'Hijau Madrasah',
    primary: '#156142',
    accent: '#1e7e56',
    dark: '#0b2e20',
  },
  {
    id: 'merah-marun',
    label: 'Merah Marun',
    primary: '#8b1e3f',
    accent: '#b22b52',
    dark: '#330b17',
  },
  {
    id: 'navy-klasik',
    label: 'Navy Klasik',
    primary: '#1e3a5f',
    accent: '#2b548a',
    dark: '#0c1b2e',
  },
  {
    id: 'cokelat-cendekia',
    label: 'Cokelat Cendekia',
    primary: '#7c4a1d',
    accent: '#9a5f28',
    dark: '#2c1a0a',
  },
]

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

/** Strictly validates `#RRGGBB` hex colors so untrusted values can never inject CSS. */
export function sanitizeHexColor(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string') return fallback
  const trimmed = raw.trim()
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toLowerCase() : fallback
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)))
}

function toHex(r: number, g: number, b: number): string {
  return `#${[r, g, b].map((c) => clampByte(c).toString(16).padStart(2, '0')).join('')}`
}

/**
 * Automatically derives a harmonious brighter accent and deep institutional dark tone
 * from any custom primary `#RRGGBB` color chosen by the admin.
 */
export function deriveThemePalette(primaryHex: string): SchoolThemePalette {
  const primary = sanitizeHexColor(primaryHex, DEFAULT_THEME.primary)
  const r = Number.parseInt(primary.slice(1, 3), 16)
  const g = Number.parseInt(primary.slice(3, 5), 16)
  const b = Number.parseInt(primary.slice(5, 7), 16)

  // Lighter/livelier accent (+18% toward white)
  const accent = toHex(r + (255 - r) * 0.18, g + (255 - g) * 0.18, b + (255 - b) * 0.18)
  // Deep institutional dark surface (32% luminance)
  const dark = toHex(r * 0.32, g * 0.32, b * 0.32)

  return { primary, accent, dark }
}

/** Resolves CSS custom properties to inject on `<html>` during SSR (zero FOUC). */
export function resolveThemeCssVars(input?: {
  temaPrimary?: string
  temaAccent?: string
  temaDark?: string
}): Record<'--color-primary' | '--color-accent' | '--color-brand-dark', string> {
  return {
    '--color-primary': sanitizeHexColor(input?.temaPrimary, DEFAULT_THEME.primary),
    '--color-accent': sanitizeHexColor(input?.temaAccent, DEFAULT_THEME.accent),
    '--color-brand-dark': sanitizeHexColor(input?.temaDark, DEFAULT_THEME.dark),
  }
}
