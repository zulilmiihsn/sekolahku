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
            <div className="flex items-start gap-3 p-4 bg-white/60 rounded-xl border border-gray-100">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <MapPin className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-primary text-sm">Alamat</h4>
                <p className="text-text/70 text-sm leading-relaxed">{kontak.alamat}</p>
              </div>
            </div>
          )}

          {kontak.telepon && (
            <div className="flex items-start gap-3 p-4 bg-white/60 rounded-xl border border-gray-100">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Phone className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-primary text-sm">Telepon</h4>
                <a
                  href={`tel:${kontak.telepon}`}
                  className="text-text/80 hover:text-primary text-sm transition-colors"
                >
                  {kontak.telepon}
                </a>
              </div>
            </div>
          )}

          {kontak.email && (
            <div className="flex items-start gap-3 p-4 bg-white/60 rounded-xl border border-gray-100">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <Mail className="w-5 h-5 text-primary" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h4 className="font-semibold text-primary text-sm">Email</h4>
                <a
                  href={`mailto:${kontak.email}`}
                  className="text-text/80 hover:text-primary text-sm transition-colors break-all"
                >
                  {kontak.email}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white/80 rounded-2xl p-6 sm:p-8 border border-gray-100 shadow-sm flex flex-col justify-between gap-6">
        <div>
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
            <GraduationCap className="w-6 h-6 text-primary" aria-hidden="true" />
          </div>
          <h3 className="text-xl font-bold text-primary mb-2">Pendaftaran Siswa Baru</h3>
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
