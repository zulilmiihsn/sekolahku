import type { Metadata } from 'next'
import PendaftaranClient from './PendaftaranClient'

export const metadata: Metadata = {
  title: 'Pendaftaran Siswa Baru (PPDB)',
  description:
    'Formulir pendaftaran peserta didik baru (PPDB) online dan layanan cek status pendaftaran resmi sekolah.',
}

export default function PendaftaranPage() {
  return <PendaftaranClient />
}
