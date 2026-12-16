/**
 * Public entity queries (berita, ekstrakurikuler, fasilitas, galeri,
 * guru, program, prestasi, profil sekolah). Split from
 * `settingsQueries` because these read entity tables directly via the
 * anon Supabase client instead of the Setting key/value store.
 */
import { cache } from 'react'
import { logError } from '../logger'
import { supabase } from '../supabaseClient'

function exceptionMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

export async function queryBeritaList(limit = 50) {
  try {
    const { data, error } = await supabase
      .from('Berita')
      .select('id, judul, deskripsi, gambar, tanggal, slug, views')
      .eq('status', 'published')
      .order('tanggal', { ascending: false })
      .limit(limit)

    if (error) {
      logError('queryBeritaList error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryBeritaList exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export const queryBeritaById = cache(async (id: number) => {
  try {
    const { data, error } = await supabase
      .from('Berita')
      .select('id, judul, deskripsi, konten, gambar, tanggal, slug, views')
      .eq('id', id)
      .eq('status', 'published')
      .single()

    if (error) {
      logError('queryBeritaById error', error.message, 'QUERY')
      return null
    }
    return data
  } catch (error) {
    logError('queryBeritaById exception', exceptionMessage(error), 'QUERY')
    return null
  }
})

export async function queryEkstrakurikuler() {
  try {
    const { data, error } = await supabase
      .from('Ekstrakurikuler')
      .select('id, nama, deskripsi, foto, kategori, jadwal, pembina')
      .eq('status', 'active')
      .order('id', { ascending: true })
      .limit(50)

    if (error) {
      logError('queryEkstrakurikuler error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryEkstrakurikuler exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryFasilitas() {
  try {
    const { data, error } = await supabase
      .from('Fasilitas')
      .select('id, nama, deskripsi, kategori, kapasitas, status, foto')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      logError('queryFasilitas error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryFasilitas exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryGaleri(limit = 50) {
  try {
    const { data, error } = await supabase
      .from('Galeri')
      .select('id, judul, deskripsi, foto, kategori, tanggal')
      .eq('status', 'published')
      .order('tanggal', { ascending: false })
      .limit(limit)

    if (error) {
      logError('queryGaleri error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryGaleri exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryGuru() {
  try {
    const { data, error } = await supabase
      .from('Guru')
      .select('id, nama, jabatan, foto, kategori')
      .order('created_at', { ascending: false })
      .limit(100)

    if (error) {
      logError('queryGuru error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryGuru exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryProgram() {
  try {
    const { data, error } = await supabase
      .from('Program')
      .select('id, nama, deskripsi, kategori, durasi, target, manfaat, persyaratan, biaya, aktif')
      .eq('aktif', true)
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      logError('queryProgram error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryProgram exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryPrestasi() {
  try {
    const { data, error } = await supabase
      .from('Prestasi')
      .select('id, judul, deskripsi, kategori, tingkat, tahun, pencapaian, foto, created_at')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) {
      logError('queryPrestasi error', error.message, 'QUERY')
      return []
    }
    return data || []
  } catch (error) {
    logError('queryPrestasi exception', exceptionMessage(error), 'QUERY')
    return []
  }
}

export async function queryTentang() {
  try {
    const { data, error } = await supabase
      .from('ProfilSekolah')
      .select('section, konten')
      .eq('section', 'tentang')
      .maybeSingle()

    if (error) {
      logError('queryTentang error', error.message, 'QUERY')
      return null
    }
    if (data?.konten) {
      return typeof data.konten === 'string' ? JSON.parse(data.konten) : data.konten
    }
    return null
  } catch (error) {
    logError('queryTentang exception', exceptionMessage(error), 'QUERY')
    return null
  }
}
