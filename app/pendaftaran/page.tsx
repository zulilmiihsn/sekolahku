import type { Metadata } from 'next'
import { queryIdentitasSekolah, queryKontak, querySiteName } from '../utils/queries'
import PendaftaranClient from './PendaftaranClient'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Pendaftaran Siswa Baru (PPDB)',
  description:
    'Formulir pendaftaran peserta didik baru (PPDB) online dan layanan cek status pendaftaran resmi sekolah.',
}

export default async function PendaftaranPage() {
  const [siteName, identitas, kontak] = await Promise.all([
    querySiteName(),
    queryIdentitasSekolah(),
    queryKontak(),
  ])

  return (
    <PendaftaranClient
      siteName={siteName}
      identitas={identitas}
      kontak={kontak}
      academicYear={new Date().getFullYear()}
    />
  )
}
