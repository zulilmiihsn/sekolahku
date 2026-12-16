import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryIdentitasSekolah, querySiteName } from '../utils/queries'
import DokumenAgendaClient from './DokumenAgendaClient'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Agenda & Pusat Dokumen',
  description:
    'Kalender akademik, jadwal PPDB, serta pusat unduhan brosur, panduan, dan dokumen resmi sekolah.',
}

export default async function DokumenPage() {
  const [identitas, siteName] = await Promise.all([queryIdentitasSekolah(), querySiteName()])

  return (
    <AnimasiHalaman>
      <div className="bg-slate-50/70 min-h-[100dvh]">
        <div className="bg-white border-b border-slate-200/80">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
            <div className="flex items-center gap-3.5 mb-3">
              <span className="w-1 h-8 rounded-full bg-primary flex-shrink-0" aria-hidden="true" />
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Agenda &amp; Pusat Dokumen
              </h1>
            </div>
            <p className="text-slate-600 text-base sm:text-lg max-w-2xl leading-relaxed">
              Kalender kegiatan tahunan, jadwal PPDB, serta dokumen informasi resmi {siteName}.
            </p>
          </div>
        </div>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <DokumenAgendaClient agenda={identitas.agenda} dokumen={identitas.dokumen} />
        </div>
      </div>
    </AnimasiHalaman>
  )
}
