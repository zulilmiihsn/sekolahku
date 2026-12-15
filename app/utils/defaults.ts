/**
 * Fallback content shown when the database is unreachable or a setting
 * has never been configured. Centralised so public queries and API
 * routes degrade to identical placeholders instead of diverging copies.
 */
export const DEFAULT_SITE_NAME = 'Sekolah Modern'

export const DEFAULT_KONTAK = {
  alamat: 'Jl. Pendidikan No. 123, Jakarta',
  email: 'info@sekolahmodern.com',
  telepon: '021-12345678',
  lat: '-6.2',
  lng: '106.816666',
}

export const DEFAULT_FAQ_ITEMS = [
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
