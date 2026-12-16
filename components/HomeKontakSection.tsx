import { ArrowUpRight, GraduationCap, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import type { KontakInfo } from '../app/utils/queries'
import PesanForm from './PesanForm'
import ScrollReveal from './ScrollReveal'

interface HomeKontakSectionProps {
  kontak: Pick<KontakInfo, 'alamat' | 'email' | 'telepon'>
}

/** Editorial 5/7 contact split paired with hairline-separated contact channels and message form. */
export default function HomeKontakSection({ kontak }: HomeKontakSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
      <ScrollReveal className="lg:col-span-5 space-y-8">
        <p className="text-slate-600 text-base sm:text-lg leading-[1.75]">
          Ada pertanyaan mengenai pendaftaran siswa baru, kurikulum, atau jadwal kunjungan sekolah?
          Tim sekretariat kami siap membantu melalui kanal resmi berikut.
        </p>

        <div className="border-t border-slate-200 divide-y divide-slate-200">
          {kontak.alamat && (
            <div className="py-5 flex items-start gap-4">
              <MapPin
                className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h3 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                  Alamat Sekretariat
                </h3>
                <p className="text-slate-900 font-medium text-sm sm:text-base leading-relaxed mt-1">
                  {kontak.alamat}
                </p>
              </div>
            </div>
          )}

          {kontak.telepon && (
            <a
              href={`tel:${kontak.telepon}`}
              className="group py-5 flex items-center justify-between gap-4 transition-colors hover:text-primary"
            >
              <div className="flex items-start gap-4 min-w-0">
                <Phone
                  className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                    Telepon
                  </span>
                  <span className="block text-slate-900 group-hover:text-primary font-semibold text-sm sm:text-base mt-1 transition-colors">
                    {kontak.telepon}
                  </span>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 flex-shrink-0"
                aria-hidden="true"
              />
            </a>
          )}

          {kontak.email && (
            <a
              href={`mailto:${kontak.email}`}
              className="group py-5 flex items-center justify-between gap-4 transition-colors hover:text-primary"
            >
              <div className="flex items-start gap-4 min-w-0">
                <Mail
                  className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <span className="block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">
                    Surel Resmi
                  </span>
                  <span className="block text-slate-900 group-hover:text-primary font-semibold text-sm sm:text-base break-all mt-1 transition-colors">
                    {kontak.email}
                  </span>
                </div>
              </div>
              <ArrowUpRight
                className="w-4 h-4 text-slate-400 group-hover:text-primary transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 flex-shrink-0"
                aria-hidden="true"
              />
            </a>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/pendaftaran"
            className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-brand-dark text-white hover:bg-primary text-sm font-semibold transition-colors duration-300 active:scale-[0.98]"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            <span>Daftar PPDB Online</span>
          </Link>
          <Link
            href="/tanya-jawab"
            className="inline-flex items-center px-5 py-3 rounded-xl border border-slate-300 bg-white text-slate-700 hover:border-primary/50 hover:text-primary text-sm font-semibold transition-colors active:scale-[0.98]"
          >
            Lihat FAQ
          </Link>
        </div>
      </ScrollReveal>

      <ScrollReveal delayMs={100} className="lg:col-span-7">
        <PesanForm />
      </ScrollReveal>
    </div>
  )
}
