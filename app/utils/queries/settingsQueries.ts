/**
 * Public queries backed by the Setting table (site name, contact info,
 * FAQ list, school identity). Wrapped with React `cache()` so layout,
 * metadata, and page components share one DB round-trip per render.
 */
import { cache } from 'react'
import {
  DEFAULT_FAQ_ITEMS,
  DEFAULT_IDENTITAS_SEKOLAH,
  DEFAULT_KONTAK,
  DEFAULT_SITE_NAME,
  type IdentitasSekolah,
} from '../defaults'
import { logError } from '../logger'
import {
  getSettingValue,
  getSettingValues,
  KONTAK_PUBLIC_KEYS,
  KONTAK_SETTING_KEYS,
  SETTING_KEYS,
} from '../settingsStore'

export interface KontakInfo {
  alamat: string
  email: string
  telepon: string
  lat: string
  lng: string
}

export interface FaqItem {
  id: number
  q: string
  a: string
}

export const querySiteName = cache(async (): Promise<string> => {
  try {
    const val = await getSettingValue(SETTING_KEYS.siteName)
    return val || DEFAULT_SITE_NAME
  } catch (error) {
    logError(
      'querySiteName exception',
      error instanceof Error ? error.message : String(error),
      'QUERY'
    )
    return DEFAULT_SITE_NAME
  }
})

export const queryKontak = cache(async (): Promise<KontakInfo> => {
  try {
    const map = await getSettingValues(KONTAK_PUBLIC_KEYS)
    return {
      alamat: map[KONTAK_SETTING_KEYS.alamat] || DEFAULT_KONTAK.alamat,
      email: map[KONTAK_SETTING_KEYS.email] || DEFAULT_KONTAK.email,
      telepon: map[KONTAK_SETTING_KEYS.telepon] || DEFAULT_KONTAK.telepon,
      lat: map[KONTAK_SETTING_KEYS.lat] || DEFAULT_KONTAK.lat,
      lng: map[KONTAK_SETTING_KEYS.lng] || DEFAULT_KONTAK.lng,
    }
  } catch (error) {
    logError(
      'queryKontak exception',
      error instanceof Error ? error.message : String(error),
      'QUERY'
    )
    return { ...DEFAULT_KONTAK }
  }
})

export const queryFaq = cache(async (): Promise<FaqItem[]> => {
  try {
    const raw = await getSettingValue(SETTING_KEYS.faqList)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed as FaqItem[]
    }
    return DEFAULT_FAQ_ITEMS
  } catch (error) {
    logError('queryFaq exception', error instanceof Error ? error.message : String(error), 'QUERY')
    return DEFAULT_FAQ_ITEMS
  }
})

export const queryIdentitasSekolah = cache(async (): Promise<IdentitasSekolah> => {
  try {
    const raw = await getSettingValue(SETTING_KEYS.identitasSekolah)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<IdentitasSekolah>
      return {
        ...DEFAULT_IDENTITAS_SEKOLAH,
        ...parsed,
        agenda: Array.isArray(parsed.agenda) ? parsed.agenda : DEFAULT_IDENTITAS_SEKOLAH.agenda,
        dokumen: Array.isArray(parsed.dokumen) ? parsed.dokumen : DEFAULT_IDENTITAS_SEKOLAH.dokumen,
        testimoni: Array.isArray(parsed.testimoni)
          ? parsed.testimoni
          : DEFAULT_IDENTITAS_SEKOLAH.testimoni,
        struktur:
          Array.isArray(parsed.struktur) && parsed.struktur.length > 0
            ? parsed.struktur
            : DEFAULT_IDENTITAS_SEKOLAH.struktur,
        berandaPilar:
          Array.isArray(parsed.berandaPilar) && parsed.berandaPilar.length > 0
            ? parsed.berandaPilar
            : DEFAULT_IDENTITAS_SEKOLAH.berandaPilar,
      }
    }
    return DEFAULT_IDENTITAS_SEKOLAH
  } catch (error) {
    logError(
      'queryIdentitasSekolah exception',
      error instanceof Error ? error.message : String(error),
      'QUERY'
    )
    return DEFAULT_IDENTITAS_SEKOLAH
  }
})
