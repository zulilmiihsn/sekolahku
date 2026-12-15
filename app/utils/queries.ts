import { logError } from './logger'
import { getSettingValue, getSettingValues } from './settingsStore'
import { supabase } from './supabaseClient'

export interface KontakInfo {
  alamat: string
  email: string
  telepon: string
  lat: string
  lng: string
}

export async function querySiteName(): Promise<string> {
  try {
    const val = await getSettingValue('site_name')
    return val || 'Sekolah Modern'
  } catch {
    return 'Sekolah Modern'
  }
}

export async function queryKontak(): Promise<KontakInfo> {
  try {
    const map = await getSettingValues([
      'alamat',
      'email_kontak',
      'telepon',
      'lat_sekolah',
      'lng_sekolah',
    ])
    return {
      alamat: map.alamat || 'Jl. Pendidikan No. 123, Jakarta',
      email: map.email_kontak || 'info@sekolahmodern.com',
      telepon: map.telepon || '021-12345678',
      lat: map.lat_sekolah || '-6.2',
      lng: map.lng_sekolah || '106.816666',
    }
  } catch {
    return {
      alamat: 'Jl. Pendidikan No. 123, Jakarta',
      email: 'info@sekolahmodern.com',
      telepon: '021-12345678',
      lat: '-6.2',
      lng: '106.816666',
    }
  }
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
    logError(
      'queryBeritaList exception',
      error instanceof Error ? error.message : String(error),
      'QUERY'
    )
    return []
  }
}

export async function queryBeritaById(id: number) {
  try {
    const { data, error } = await supabase
      .from('Berita')
      .select('id, judul, deskripsi, konten, gambar, tanggal, slug, views')
      .eq('id', id)
      .eq('status', 'published')
      .single()

    if (error) return null
    return data
  } catch {
    return null
  }
}

export async function queryEkstrakurikuler() {
  try {
    const { data, error } = await supabase
      .from('Ekstrakurikuler')
      .select('id, nama, deskripsi, foto, kategori, jadwal, pembina')
      .eq('status', 'active')
      .order('id', { ascending: true })
      .limit(50)

    if (error) return []
    return data || []
  } catch {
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

    if (error) return []
    return data || []
  } catch {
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

    if (error) return []
    return data || []
  } catch {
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

    if (error) return []
    return data || []
  } catch {
    return []
  }
}

export async function queryProgram() {
  try {
    const { data, error } = await supabase
      .from('Program')
      .select('id, nama, deskripsi, kategori, durasi, target, manfaat, persyaratan, biaya, aktif')
      .order('created_at', { ascending: false })
      .limit(50)

    if (error) return []
    return data || []
  } catch {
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

    if (error) return []
    return data || []
  } catch {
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

    if (!error && data?.konten) {
      return typeof data.konten === 'string' ? JSON.parse(data.konten) : data.konten
    }
    return null
  } catch {
    return null
  }
}

export async function queryFaq() {
  const defaultFaq = [
    {
      id: 1,
      q: 'Bagaimana cara mendaftar?',
      a: 'Silakan kunjungi halaman Pendaftaran dan isi formulir yang tersedia.',
    },
    {
      id: 2,
      q: 'Apakah ada beasiswa?',
      a: 'Ya, tersedia program beasiswa untuk siswa berprestasi dan kurang mampu.',
    },
    {
      id: 3,
      q: 'Dimana lokasi sekolah?',
      a: 'Sekolah Modern berlokasi di pusat kota dengan akses mudah.',
    },
  ]
  try {
    const raw = await getSettingValue('faq_list')
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    }
    return defaultFaq
  } catch {
    return defaultFaq
  }
}
