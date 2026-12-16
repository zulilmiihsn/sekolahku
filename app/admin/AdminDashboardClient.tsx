'use client'

import {
  Award,
  BookOpen,
  Building2,
  ClipboardList,
  ExternalLink,
  HelpCircle,
  Home,
  Inbox,
  LogOut,
  type LucideIcon,
  MapPin,
  Menu,
  Newspaper,
  Settings,
  ShieldCheck,
  UploadCloud,
  User,
  Users,
  X,
} from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { LoadingSpinner } from '../../components/LoadingSpinner'
import SchoolLogoMark from '../../components/SchoolLogoMark'
import { clientFetchSiteName } from '../utils/api'
import { useFocusTrap } from '../utils/useFocusTrap'
import { adminFetch, adminJsonInit } from './utils/adminApi'

function TabLoadingFallback() {
  return (
    <div className="py-16 flex justify-center">
      <LoadingSpinner />
    </div>
  )
}

const AdminOverview = dynamic(() => import('./components/AdminOverview'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminPendaftaran = dynamic(() => import('./components/AdminPendaftaran'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminPesan = dynamic(() => import('./components/AdminPesan'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminIdentitas = dynamic(() => import('./components/AdminIdentitas'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminFaq = dynamic(() => import('./components/AdminFaq'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminBerita = dynamic(() => import('./components/AdminBerita'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminFasilitas = dynamic(() => import('./components/AdminFasilitas'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminPrestasi = dynamic(() => import('./components/AdminPrestasi'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminGaleri = dynamic(() => import('./components/AdminGaleri'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminEkstrakurikuler = dynamic(() => import('./components/AdminEkstrakurikuler'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminProfil = dynamic(() => import('./components/AdminProfil'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminProgram = dynamic(() => import('./components/AdminProgram'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminTentang = dynamic(() => import('./components/AdminTentang'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminGuru = dynamic(() => import('./components/AdminGuru'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminKategoriGuru = dynamic(() => import('./components/AdminKategoriGuru'), {
  ssr: false,
  loading: TabLoadingFallback,
})
const AdminKontak = dynamic(() => import('./components/AdminKontak'), {
  ssr: false,
  loading: TabLoadingFallback,
})

interface AdminMenuGroup {
  heading: string
  items: Array<{ key: string; label: string; icon: LucideIcon }>
}

const MENU_GROUPS: AdminMenuGroup[] = [
  {
    heading: 'Utama & Layanan',
    items: [
      { key: 'dashboard', label: 'Dashboard', icon: Home },
      { key: 'pendaftaran', label: 'Pendaftaran PPDB', icon: ClipboardList },
      { key: 'pesan', label: 'Pesan Masuk', icon: Inbox },
      { key: 'identitas', label: 'Identitas, Hero & Struktur', icon: ShieldCheck },
    ],
  },
  {
    heading: 'Konten & Akademik',
    items: [
      { key: 'berita', label: 'Berita', icon: Newspaper },
      { key: 'program', label: 'Program Unggulan', icon: BookOpen },
      { key: 'guru', label: 'Guru & Staff', icon: Users },
      { key: 'fasilitas', label: 'Fasilitas', icon: Building2 },
      { key: 'prestasi', label: 'Prestasi', icon: Award },
      { key: 'ekstrakurikuler', label: 'Ekstrakurikuler', icon: BookOpen },
      { key: 'galeri', label: 'Galeri', icon: UploadCloud },
      { key: 'faq', label: 'Tanya Jawab (FAQ)', icon: HelpCircle },
    ],
  },
  {
    heading: 'Pengaturan Situs',
    items: [
      { key: 'profil', label: 'Statistik & Profil', icon: User },
      { key: 'tentang', label: 'Tentang, Visi & Misi', icon: BookOpen },
      { key: 'kontak', label: 'Kontak & Lokasi', icon: MapPin },
      { key: 'kategori_guru', label: 'Kategori Guru', icon: Settings },
    ],
  },
]

const ALL_MENU_ITEMS = MENU_GROUPS.flatMap((g) => g.items)

interface AdminDashboardClientProps {
  initialSiteName?: string
  initialLogoUrl?: string
}

export default function AdminDashboardClient({
  initialSiteName = 'Sekolah Modern',
  initialLogoUrl = '',
}: AdminDashboardClientProps) {
  const [siteName, setSiteName] = useState(initialSiteName)
  const logoUrl = initialLogoUrl
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const mobileDrawerRef = useRef<HTMLElement>(null)
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), [])

  useFocusTrap(mobileDrawerRef, isMobileMenuOpen, closeMobileMenu)

  useEffect(() => {
    if (initialSiteName && initialSiteName !== 'Sekolah Modern') return
    let mounted = true
    clientFetchSiteName().then((name) => {
      if (mounted) setSiteName(name)
    })
    return () => {
      mounted = false
    }
  }, [initialSiteName])

  const handleLogout = async () => {
    try {
      await adminFetch('/api/logout', adminJsonInit('POST', {}), 'Logout gagal')
    } catch {
      // Redirect tetap dilakukan agar sesi lokal berakhir dengan aman
    } finally {
      window.location.href = '/admin/masuk'
    }
  }

  const activeLabel = ALL_MENU_ITEMS.find((m) => m.key === activeTab)?.label || 'Dashboard'

  const renderSidebarNav = (closeAfterSelect: boolean) => (
    <nav aria-label="Menu navigasi admin" className="flex-1 overflow-y-auto py-4 px-3 space-y-5">
      {MENU_GROUPS.map((group) => (
        <div key={group.heading} className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {group.heading}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon
            const active = activeTab === item.key
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => {
                  setActiveTab(item.key)
                  if (closeAfterSelect) setIsMobileMenuOpen(false)
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors min-h-[42px] text-left ${
                  active
                    ? 'bg-primary/10 text-primary font-semibold'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                }`}
              >
                <Icon
                  className={`w-4 h-4 flex-shrink-0 ${active ? 'text-primary' : 'text-slate-400'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </button>
            )
          })}
        </div>
      ))}
    </nav>
  )

  const renderSidebarFooter = () => (
    <div className="border-t border-slate-200/80 p-3 space-y-1 flex-shrink-0">
      <Link
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 transition-colors min-h-[42px]"
      >
        <ExternalLink className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden="true" />
        <span>Lihat Website</span>
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors min-h-[42px]"
      >
        <LogOut className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        <span>Keluar</span>
      </button>
    </div>
  )

  return (
    <div className="min-h-[100dvh] flex bg-slate-50 text-slate-900">
      <a
        href="#admin-main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-white focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Langsung ke konten admin
      </a>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 xl:w-72 bg-white border-r border-slate-200/80 sticky top-0 h-[100dvh] flex-shrink-0">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center gap-3 flex-shrink-0">
          <SchoolLogoMark
            logoUrl={logoUrl}
            alt={`Logo ${siteName}`}
            className="w-8 h-8 text-primary flex-shrink-0"
          />
          <div className="min-w-0">
            <p className="font-bold text-sm text-brand-dark truncate">
              {siteName || 'Sekolah Modern'}
            </p>
            <p className="text-[11px] text-slate-500">Portal Admin</p>
          </div>
        </div>
        {renderSidebarNav(false)}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Drawer Backdrop & Panel (only mounted while open to avoid off-screen tab traps) */}
      {isMobileMenuOpen && (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Tutup menu admin"
            className="lg:hidden fixed inset-0 z-40 bg-slate-900/50"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <aside
            ref={mobileDrawerRef}
            role="dialog"
            aria-modal="true"
            aria-label="Navigasi admin mobile"
            className="lg:hidden fixed top-0 left-0 h-[100dvh] w-72 max-w-[85vw] bg-white shadow-2xl z-50 flex flex-col animate-page-enter"
          >
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-slate-200/80 flex-shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <SchoolLogoMark
                  logoUrl={logoUrl}
                  alt={`Logo ${siteName}`}
                  className="w-7 h-7 text-primary flex-shrink-0"
                />
                <span className="font-bold text-sm text-brand-dark truncate">
                  {siteName || 'Sekolah Modern'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Tutup menu navigasi"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            {renderSidebarNav(true)}
            {renderSidebarFooter()}
          </aside>
        </>
      )}

      {/* Main Content Column (Single Unified Sticky Topbar — No Double Header on Mobile) */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Buka menu navigasi"
              aria-expanded={isMobileMenuOpen}
              className="lg:hidden -ml-2 p-2 rounded-lg text-slate-600 hover:text-primary hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center flex-shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>
            <h1 className="text-base sm:text-xl font-bold text-slate-900 truncate">
              {activeLabel}
            </h1>
          </div>

          <div className="flex items-center gap-3 flex-shrink-0">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-primary transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              Website
            </Link>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 border border-emerald-200/80 text-xs font-medium text-emerald-800">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
              Aktif
            </span>
          </div>
        </header>

        <main id="admin-main" className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto">
            {activeTab === 'dashboard' && <AdminOverview onNavigate={setActiveTab} />}
            {activeTab === 'pendaftaran' && <AdminPendaftaran />}
            {activeTab === 'pesan' && <AdminPesan />}
            {activeTab === 'identitas' && <AdminIdentitas siteName={siteName} />}
            {activeTab === 'profil' && <AdminProfil />}
            {activeTab === 'program' && <AdminProgram />}
            {activeTab === 'berita' && <AdminBerita />}
            {activeTab === 'tentang' && <AdminTentang />}
            {activeTab === 'guru' && <AdminGuru />}
            {activeTab === 'kategori_guru' && <AdminKategoriGuru />}
            {activeTab === 'fasilitas' && <AdminFasilitas />}
            {activeTab === 'prestasi' && <AdminPrestasi />}
            {activeTab === 'kontak' && <AdminKontak />}
            {activeTab === 'galeri' && <AdminGaleri />}
            {activeTab === 'ekstrakurikuler' && <AdminEkstrakurikuler />}
            {activeTab === 'faq' && <AdminFaq />}
          </div>
        </main>
      </div>
    </div>
  )
}
