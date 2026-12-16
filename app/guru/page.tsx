import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import StrukturOrganisasi from '../../components/StrukturOrganisasi'
import { queryGuru, queryIdentitasSekolah, queryKontak, querySiteName } from '../utils/queries'
import GuruListClient, { type PublicGuruItem } from './GuruListClient'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Struktur Organisasi & Guru',
  description:
    'Bagan susunan struktur organisasi sekolah beserta daftar tenaga pendidik dan kependidikan resmi.',
}

export default async function GuruPage() {
  const [guruList, identitas, kontak, siteName] = await Promise.all([
    queryGuru() as Promise<PublicGuruItem[]>,
    queryIdentitasSekolah(),
    queryKontak(),
    querySiteName(),
  ])

  return (
    <AnimasiHalaman>
      <div className="bg-slate-50/70 min-h-[100dvh] print:bg-white print:min-h-0">
        {/* Header (hidden when exporting org chart PDF) */}
        <div className="no-print bg-white border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="flex items-center gap-3.5 mb-3">
              <span className="w-1 h-8 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Struktur Organisasi &amp; Guru
              </h1>
            </div>
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
              Susunan pimpinan, koordinasi bidang, serta daftar tenaga pendidik dan kependidikan{' '}
              {siteName}.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16 print:max-w-none print:p-0 print:space-y-0">
          {/* Auto-Layout Org Chart with Official School Letterhead on Print/PDF */}
          <StrukturOrganisasi
            nodes={identitas.struktur}
            guruList={guruList}
            siteName={siteName}
            identitas={identitas}
            kontak={kontak}
            academicYear={new Date().getFullYear()}
          />

          {/* Teacher & Staff List (hidden when exporting org chart PDF) */}
          <section aria-labelledby="daftar-guru-heading" className="no-print space-y-8">
            <div className="flex items-center gap-3.5">
              <span className="w-1 h-7 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
              <h2
                id="daftar-guru-heading"
                className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight"
              >
                Daftar Guru &amp; Staff
              </h2>
            </div>

            <GuruListClient initialGuru={guruList} />
          </section>
        </div>
      </div>
    </AnimasiHalaman>
  )
}
