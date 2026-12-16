import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import type { KontakInfo } from '../app/utils/queries'
import PesanForm from './PesanForm'

interface HomeKontakSectionProps {
  kontak: Pick<KontakInfo, 'alamat' | 'email' | 'telepon'>
}

/** Server-rendered contact details and registration CTA for the homepage. */
export default function HomeKontakSection({ kontak }: HomeKontakSectionProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
      <div className="space-y-4">
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-primary mb-2">Hubungi Kami</h3>
          <p className="text-text/70 text-sm sm:text-base leading-relaxed">
            Ada pertanyaan mengenai pendaftaran, program akademik, atau fasilitas sekolah? Hubungi
            kami melalui kanal resmi berikut.
          </p>
        </div>

        <div className="space-y-3">
          {kontak.alamat && (
            <div className="flex items-start gap-3.5 p-4 bg-white rounded-xl border border-slate-200/80">
              <MapPin
                className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-900 text-sm">Alamat</h4>
                <p className="text-slate-600 text-sm leading-relaxed mt-0.5">{kontak.alamat}</p>
              </div>
            </div>
          )}

          {kontak.telepon && (
            <div className="flex items-start gap-3.5 p-4 bg-white rounded-xl border border-slate-200/80">
              <Phone
                className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-900 text-sm">Telepon</h4>
                <a
                  href={`tel:${kontak.telepon}`}
                  className="text-slate-600 hover:text-primary text-sm transition-colors mt-0.5 inline-block"
                >
                  {kontak.telepon}
                </a>
              </div>
            </div>
          )}

          {kontak.email && (
            <div className="flex items-start gap-3.5 p-4 bg-white rounded-xl border border-slate-200/80">
              <Mail
                className="w-5 h-5 text-primary mt-0.5 flex-shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <div className="min-w-0">
                <h4 className="font-semibold text-slate-900 text-sm">Email</h4>
                <a
                  href={`mailto:${kontak.email}`}
                  className="text-slate-600 hover:text-primary text-sm transition-colors break-all mt-0.5 inline-block"
                >
                  {kontak.email}
                </a>
              </div>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Link
            href="/pendaftaran"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-brand-dark text-white hover:bg-primary text-sm font-semibold transition-colors active:scale-[0.98]"
          >
            <GraduationCap className="w-4 h-4" aria-hidden="true" />
            Daftar PPDB Online
          </Link>
          <Link
            href="/tanya-jawab"
            className="inline-flex items-center px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-700 hover:border-primary/40 hover:text-primary text-sm font-semibold transition-colors"
          >
            Lihat FAQ
          </Link>
        </div>
      </div>

      <PesanForm />
    </div>
  )
}
