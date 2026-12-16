import { ArrowRight, Clock, Globe, Mail, MapPin, Phone, Share2, Video } from 'lucide-react'
import Link from 'next/link'
import type { KontakInfo } from '../app/utils/queries'
import { isSafeExternalUrl } from '../app/utils/urlHelpers'
import SchoolLogoMark from './SchoolLogoMark'

const PROFIL_LINKS = [
  { href: '/', label: 'Beranda' },
  { href: '/tentang', label: 'Tentang Sekolah' },
  { href: '/guru', label: 'Struktur & Guru' },
  { href: '/fasilitas', label: 'Fasilitas Kampus' },
  { href: '/prestasi', label: 'Prestasi Siswa' },
]

const AKADEMIK_LINKS = [
  { href: '/program', label: 'Program Unggulan' },
  { href: '/ekstrakurikuler', label: 'Ekstrakurikuler' },
  { href: '/dokumen', label: 'Agenda & Dokumen' },
  { href: '/berita', label: 'Berita & Pengumuman' },
  { href: '/galeri', label: 'Galeri Kegiatan' },
  { href: '/tanya-jawab', label: 'Tanya Jawab (FAQ)' },
]

export interface SocialLinksConfig {
  instagram?: string
  facebook?: string
  youtube?: string
}

export interface FooterIdentitasMeta {
  logoUrl?: string
  npsn?: string
  akreditasi?: string
  kurikulum?: string
}

interface FooterProps {
  initialSiteName?: string
  initialKontak?: Pick<KontakInfo, 'alamat' | 'email' | 'telepon'>
  initialSocials?: SocialLinksConfig
  initialIdentitas?: FooterIdentitasMeta
}

export default function Footer({
  initialSiteName = 'Sekolah Modern',
  initialKontak = { alamat: '', email: '', telepon: '' },
  initialSocials,
  initialIdentitas,
}: FooterProps) {
  const kontak = initialKontak
  const siteName = initialSiteName

  const activeSocials = [
    { href: initialSocials?.instagram, icon: Share2, label: 'Instagram' },
    { href: initialSocials?.facebook, icon: Globe, label: 'Facebook' },
    { href: initialSocials?.youtube, icon: Video, label: 'YouTube' },
  ].filter((item): item is { href: string; icon: typeof Share2; label: string } =>
    isSafeExternalUrl(item.href)
  )

  const credentials = [
    initialIdentitas?.npsn ? `NPSN ${initialIdentitas.npsn}` : null,
    initialIdentitas?.akreditasi ? `Akreditasi ${initialIdentitas.akreditasi}` : null,
    initialIdentitas?.kurikulum || null,
  ].filter((item): item is string => Boolean(item))

  return (
    <footer className="bg-brand-dark architectural-grid-dark text-white" role="contentinfo">
      {/* Top Institutional Identity & Quick Action Row */}
      <div className="border-b border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center gap-4">
            <SchoolLogoMark
              logoUrl={initialIdentitas?.logoUrl}
              alt={`Logo ${siteName}`}
              className="w-11 h-11 text-sky-300 flex-shrink-0"
            />
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-[-0.03em] text-white">
                {siteName}
              </h2>
              {credentials.length > 0 && (
                <p className="text-xs sm:text-sm font-mono text-sky-200/85 mt-1">
                  {credentials.join(' · ')}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/pendaftaran"
              className="group inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-white text-brand-dark text-sm font-semibold hover:bg-sky-50 active:scale-[0.98] transition-all"
            >
              <span>Daftar PPDB</span>
              <ArrowRight
                className="w-4 h-4 text-primary transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
            <Link
              href="/tanya-jawab"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-white/25 text-white text-sm font-semibold hover:bg-white/10 active:scale-[0.98] transition-all"
            >
              Tanya Jawab
            </Link>
          </div>
        </div>
      </div>

      {/* Balanced 4-Column Main Footer Body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Column 1: Address & Direct Contact */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-5">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-200/80">
              Sekretariat &amp; Kontak
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-sky-300 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <span className="leading-relaxed">{kontak.alamat || 'Alamat belum diatur'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-sky-300 flex-shrink-0" aria-hidden="true" />
                {kontak.telepon ? (
                  <a href={`tel:${kontak.telepon}`} className="hover:text-white transition-colors">
                    {kontak.telepon}
                  </a>
                ) : (
                  <span>Telepon belum diatur</span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-sky-300 flex-shrink-0" aria-hidden="true" />
                {kontak.email ? (
                  <a
                    href={`mailto:${kontak.email}`}
                    className="hover:text-white transition-colors break-all"
                  >
                    {kontak.email}
                  </a>
                ) : (
                  <span>Email belum diatur</span>
                )}
              </div>
            </div>

            {activeSocials.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white/[0.07] border border-white/10 text-xs font-medium text-slate-200 hover:bg-primary hover:border-primary hover:text-white transition-colors active:scale-[0.98]"
                    aria-label={`Kunjungi ${social.label} resmi ${siteName}`}
                  >
                    <social.icon className="w-3.5 h-3.5" aria-hidden="true" />
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Column 2: Profil Sekolah */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-200/80 mb-4">
              Profil Sekolah
            </h3>
            <nav className="space-y-2.5" aria-label="Navigasi profil sekolah">
              {PROFIL_LINKS.map((link) => (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    className="editorial-link text-sm text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </div>
              ))}
            </nav>
          </div>

          {/* Column 3: Akademik & Informasi */}
          <div className="lg:col-span-3">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-200/80 mb-4">
              Akademik &amp; Informasi
            </h3>
            <nav className="space-y-2.5" aria-label="Navigasi akademik">
              {AKADEMIK_LINKS.map((link) => (
                <div key={link.href}>
                  <Link
                    href={link.href}
                    className="editorial-link text-sm text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </div>
              ))}
            </nav>
          </div>

          {/* Column 4: Jam Layanan */}
          <div className="sm:col-span-2 lg:col-span-2">
            <h3 className="font-mono text-[11px] uppercase tracking-[0.16em] text-sky-200/80 mb-4">
              Jam Layanan
            </h3>
            <div className="space-y-3 text-sm text-slate-300">
              <div className="flex items-start gap-2.5">
                <Clock className="w-4 h-4 text-sky-300 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div className="space-y-1.5">
                  <div>
                    <p className="text-white font-medium text-xs">Senin – Jumat</p>
                    <p className="text-xs text-slate-300">07.30 – 15.30 WIB</p>
                  </div>
                  <div>
                    <p className="text-white font-medium text-xs">Sabtu</p>
                    <p className="text-xs text-slate-300">08.00 – 12.00 WIB</p>
                  </div>
                </div>
              </div>
              <p className="text-xs text-slate-400 pt-1">Minggu &amp; hari libur nasional tutup.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Utility Bar */}
      <div className="border-t border-white/10 bg-black/15">
        <div className="max-w-6xl mx-auto pl-4 pr-4 sm:pl-6 lg:pl-8 sm:pr-48 py-5 pb-20 sm:pb-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/privasi" className="hover:text-white transition-colors">
              Kebijakan Privasi
            </Link>
            <a href="/sitemap.xml" className="hover:text-white transition-colors">
              Peta Situs
            </a>
            <Link href="/admin" className="hover:text-white transition-colors font-medium">
              Portal Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
