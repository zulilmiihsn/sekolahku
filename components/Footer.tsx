'use client'

import {
  ArrowUpRight,
  Globe,
  Mail,
  MapPin,
  Phone,
  School,
  Settings,
  Share2,
  Video,
} from 'lucide-react'
import Link from 'next/link'
import type { KontakInfo } from '../app/utils/queries'

const navLinks = [
  { href: '/', label: 'Beranda' },
  { href: '/tentang', label: 'Tentang' },
  { href: '/guru', label: 'Guru & Staff' },
  { href: '/fasilitas', label: 'Fasilitas' },
  { href: '/program', label: 'Program' },
  { href: '/prestasi', label: 'Prestasi' },
  { href: '/berita', label: 'Berita' },
  { href: '/galeri', label: 'Galeri' },
  { href: '/ekstrakurikuler', label: 'Ekstrakurikuler' },
  { href: '/tanya-jawab', label: 'Tanya Jawab' },
  { href: '/privasi', label: 'Kebijakan Privasi' },
]

export interface SocialLinksConfig {
  instagram?: string
  facebook?: string
  youtube?: string
}

function isSafeExternalUrl(raw?: string): raw is string {
  if (!raw) return false
  const trimmed = raw.trim()
  return trimmed.startsWith('https://') || trimmed.startsWith('http://')
}

interface FooterProps {
  initialSiteName?: string
  initialKontak?: Pick<KontakInfo, 'alamat' | 'email' | 'telepon'>
  initialSocials?: SocialLinksConfig
}

export default function Footer({
  initialSiteName = 'Sekolah Modern',
  initialKontak = { alamat: '', email: '', telepon: '' },
  initialSocials,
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

  return (
    <footer className="bg-[#0B2239] text-white border-t border-white/10" role="contentinfo">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Section */}
          <div className="sm:col-span-2 lg:col-span-5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center border border-white/15">
                <School className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">{siteName}</span>
            </div>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-md mb-6">
              Membangun generasi unggul melalui pendidikan formal yang terstruktur, fasilitas
              modern, dan tenaga pengajar profesional.
            </p>

            {activeSocials.length > 0 && (
              <div className="flex gap-3">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 bg-white/10 border border-white/15 rounded-xl flex items-center justify-center hover:bg-primary transition-colors active:scale-[0.98]"
                    aria-label={`Kunjungi ${social.label} resmi ${siteName}`}
                  >
                    <social.icon className="w-4 h-4 text-white" aria-hidden="true" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="text-sm font-semibold text-white mb-4">Navigasi</h3>
            <nav className="grid grid-cols-2 lg:grid-cols-1 gap-2.5" aria-label="Footer navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-slate-300 hover:text-white transition-colors text-sm inline-flex items-center gap-1.5 group"
                >
                  {link.label}
                  <ArrowUpRight className="w-3.5 h-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                </Link>
              ))}
            </nav>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-4">
            <h3 className="text-sm font-semibold text-white mb-4">Kontak Resmi</h3>
            <div className="space-y-3.5 text-sm text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-4 h-4 text-sky-300 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <span className="leading-relaxed">{kontak.alamat || 'Alamat belum diatur'}</span>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="w-4 h-4 text-sky-300 flex-shrink-0" aria-hidden="true" />
                <a
                  href={`mailto:${kontak.email}`}
                  className="hover:text-white transition-colors break-all"
                >
                  {kontak.email || 'Email belum diatur'}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="w-4 h-4 text-sky-300 flex-shrink-0" aria-hidden="true" />
                <a href={`tel:${kontak.telepon}`} className="hover:text-white transition-colors">
                  {kontak.telepon || 'Telepon belum diatur'}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-slate-400 text-xs sm:text-sm text-center sm:text-left">
            &copy; {new Date().getFullYear()} {siteName}. Hak cipta dilindungi.
          </div>
          <Link
            href="/admin"
            className="inline-flex items-center gap-2 px-3.5 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors min-h-[40px]"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            Admin Panel
          </Link>
        </div>
      </div>
    </footer>
  )
}
