import { GraduationCap, Mail, MapPin, Phone } from 'lucide-react'
import Link from 'next/link'
import type { KontakInfo } from '../app/utils/queries'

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
      </div>

      <div className="bg-slate-50/80 rounded-2xl p-6 sm:p-8 border border-slate-200/80 flex flex-col justify-between gap-6">
        <div>
          <GraduationCap
            className="w-8 h-8 text-primary mb-4"
            strokeWidth={1.6}
            aria-hidden="true"
          />
          <h3 className="text-xl font-bold text-slate-900 mb-2">Pendaftaran Siswa Baru</h3>
          <p className="text-text/70 text-sm sm:text-base leading-relaxed">
            Formulir pendaftaran online tersedia langsung di website. Data calon siswa dan orang tua
            akan diproses oleh tim penerimaan kami.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link
            href="/pendaftaran"
            className="flex-1 text-center px-5 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-accent active:scale-[0.98] transition-all text-sm"
          >
            Daftar Online
          </Link>
          <Link
            href="/tanya-jawab"
            className="flex-1 text-center px-5 py-3 rounded-xl border border-primary/25 text-primary font-semibold hover:bg-primary/5 active:scale-[0.98] transition-all text-sm"
          >
            Lihat FAQ
          </Link>
        </div>
      </div>
    </div>
  )
}
