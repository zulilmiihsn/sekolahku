'use client'

import {
  Award,
  BookOpen,
  Building2,
  ClipboardList,
  HelpCircle,
  Home,
  Inbox,
  LogOut,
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
import { useEffect, useRef, useState } from 'react'
import { clientFetchSiteName } from '../utils/api'
import { adminFetch, adminJsonInit } from './utils/adminApi'

const AdminOverview = dynamic(() => import('./components/AdminOverview'), { ssr: false })
const AdminPendaftaran = dynamic(() => import('./components/AdminPendaftaran'), { ssr: false })
const AdminPesan = dynamic(() => import('./components/AdminPesan'), { ssr: false })
const AdminIdentitas = dynamic(() => import('./components/AdminIdentitas'), { ssr: false })
const AdminFaq = dynamic(() => import('./components/AdminFaq'), { ssr: false })
const AdminBerita = dynamic(() => import('./components/AdminBerita'), { ssr: false })
const AdminFasilitas = dynamic(() => import('./components/AdminFasilitas'), { ssr: false })
const AdminPrestasi = dynamic(() => import('./components/AdminPrestasi'), { ssr: false })
const AdminGaleri = dynamic(() => import('./components/AdminGaleri'), { ssr: false })
const AdminEkstrakurikuler = dynamic(() => import('./components/AdminEkstrakurikuler'), {
  ssr: false,
})
const AdminProfil = dynamic(() => import('./components/AdminProfil'), { ssr: false })
const AdminProgram = dynamic(() => import('./components/AdminProgram'), { ssr: false })
const AdminTentang = dynamic(() => import('./components/AdminTentang'), { ssr: false })
const AdminGuru = dynamic(() => import('./components/AdminGuru'), { ssr: false })
const AdminKategoriGuru = dynamic(() => import('./components/AdminKategoriGuru'), { ssr: false })
const AdminKontak = dynamic(() => import('./components/AdminKontak'), { ssr: false })

const menu = [
  { key: 'dashboard', label: 'Dashboard', icon: <Home className="w-5 h-5" /> },
  { key: 'pendaftaran', label: 'Pendaftaran PPDB', icon: <ClipboardList className="w-5 h-5" /> },
  { key: 'pesan', label: 'Pesan Masuk', icon: <Inbox className="w-5 h-5" /> },
  { key: 'identitas', label: 'Identitas & Agenda', icon: <ShieldCheck className="w-5 h-5" /> },
  { key: 'profil', label: 'Profil', icon: <User className="w-5 h-5" /> },
  { key: 'program', label: 'Program', icon: <BookOpen className="w-5 h-5" /> },
  { key: 'berita', label: 'Berita', icon: <Newspaper className="w-5 h-5" /> },
  { key: 'tentang', label: 'Tentang', icon: <BookOpen className="w-5 h-5" /> },
  { key: 'guru', label: 'Guru', icon: <Users className="w-5 h-5" /> },
  { key: 'kategori_guru', label: 'Kategori Guru', icon: <Settings className="w-5 h-5" /> },
  { key: 'fasilitas', label: 'Fasilitas', icon: <Building2 className="w-5 h-5" /> },
  { key: 'prestasi', label: 'Prestasi', icon: <Award className="w-5 h-5" /> },
  { key: 'kontak', label: 'Kontak & Lokasi', icon: <MapPin className="w-5 h-5" /> },
  { key: 'galeri', label: 'Galeri', icon: <UploadCloud className="w-5 h-5" /> },
  { key: 'ekstrakurikuler', label: 'Ekstrakurikuler', icon: <BookOpen className="w-5 h-5" /> },
  { key: 'faq', label: 'Tanya Jawab (FAQ)', icon: <HelpCircle className="w-5 h-5" /> },
]

export default function AdminDashboardClient() {
  const [siteName, setSiteName] = useState('')
  const [activeTab, setActiveTab] = useState('dashboard')
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const touchStartRef = useRef(0)
  const touchEndRef = useRef(0)

  useEffect(() => {
    clientFetchSiteName().then((name) => {
      setSiteName(name)
    })
  }, [])

  const handleLogout = async () => {
    try {
      await adminFetch('/api/logout', adminJsonInit('POST', {}), 'Logout gagal')
    } catch {
      // Redirect tetap dilakukan: sesi lokal dibersihkan di sisi server
      // bila memungkinkan, dan halaman login adalah target yang aman.
    } finally {
      window.location.href = '/admin/masuk'
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartRef.current = e.targetTouches[0].clientX
    touchEndRef.current = 0
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndRef.current = e.targetTouches[0].clientX
  }

  const handleTouchEnd = () => {
    if (!touchStartRef.current || !touchEndRef.current) return
    const distance = touchStartRef.current - touchEndRef.current
    if (distance > 50 && isMobileMenuOpen) setIsMobileMenuOpen(false)
    if (distance < -50 && !isMobileMenuOpen && touchStartRef.current < 50) setIsMobileMenuOpen(true)
    touchStartRef.current = 0
    touchEndRef.current = 0
  }

  return (
    <div className="min-h-[100dvh] h-[100dvh] w-screen flex bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-72 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 border-r border-gray-100 h-full shadow-sm z-20">
        <div className="px-6 py-6 border-b border-gray-100 flex-shrink-0">
          <span className="font-extrabold text-xl tracking-wide bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {siteName || 'Sekolah Modern'}
          </span>
        </div>
        <nav className="flex-1 py-4 flex flex-col gap-1 overflow-y-auto scrollbar-hide">
          {menu.map((item) => {
            const active = activeTab === item.key
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setActiveTab(item.key)}
                className={`group flex items-center gap-3 mx-3 px-4 py-3 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${active ? 'bg-primary/10 text-primary shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-primary'}`}
              >
                <span
                  className={`transition-colors ${active ? 'text-primary' : 'text-gray-500 group-hover:text-primary'}`}
                >
                  {item.icon}
                </span>
                {item.label}
              </button>
            )
          })}
        </nav>
        <div className="mt-auto px-6 py-5 border-t border-gray-100 flex-shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 text-gray-600 hover:text-red-600 font-semibold text-sm transition-colors"
          >
            <LogOut className="w-5 h-5" />
            Kembali ke Beranda
          </button>
        </div>
      </aside>

      {/* Sidebar mobile */}
      <aside className="md:hidden fixed top-0 left-0 w-full bg-white/90 backdrop-blur border-b border-gray-100 text-gray-800 flex items-center justify-between px-4 py-3 z-30 shadow-sm">
        <span className="font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
          {siteName || 'Sekolah Modern'}
        </span>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </aside>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <button
          type="button"
          aria-label="Tutup menu"
          className="md:hidden fixed inset-0 z-40 bg-black/50"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Mobile Sidebar - Slide from left */}
      <div
        className={`md:hidden fixed top-0 left-0 h-full w-80 max-w-[85vw] bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}
      >
        {/* Mobile Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 flex-shrink-0">
          <span className="font-extrabold text-lg bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            {siteName || 'Sekolah Modern'}
          </span>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Mobile Sidebar Navigation */}
        <nav className="flex-1 overflow-y-auto scrollbar-hide py-4">
          <div className="px-4 space-y-2">
            {menu.map((item) => {
              const active = activeTab === item.key
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.key)
                    setIsMobileMenuOpen(false)
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${active ? 'bg-primary/10 text-primary' : 'text-gray-600 hover:bg-gray-50 hover:text-primary'}`}
                >
                  <span
                    className={`transition-colors ${active ? 'text-primary' : 'text-gray-500'}`}
                  >
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              )
            })}
          </div>
        </nav>

        {/* Mobile Sidebar Footer */}
        <div className="border-t border-gray-100 p-4 flex-shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
          >
            <LogOut className="w-5 h-5" />
            Kembali ke Beranda
          </button>
        </div>
      </div>

      {/* Konten utama */}
      <div
        className="flex-1 flex flex-col h-full overflow-hidden"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Topbar */}
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-gray-100 flex items-center justify-between px-6 md:px-8 py-4 flex-shrink-0">
          <div className="flex items-center gap-3">
            <h1 className="text-lg md:text-2xl font-bold text-primary">
              {menu.find((m) => m.key === activeTab)?.label || 'Dashboard'}
            </h1>
            {/* Mobile swipe indicator */}
            <div className="md:hidden flex items-center gap-1 text-xs text-gray-400">
              <span>←</span>
              <span>Swipe</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Online
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8 bg-gray-50 overflow-y-auto pt-16 md:pt-4">
          <div className="max-w-5xl mx-auto">
            {/* Tab content */}
            {activeTab === 'dashboard' && <AdminOverview onNavigate={setActiveTab} />}
            {activeTab === 'pendaftaran' && <AdminPendaftaran />}
            {activeTab === 'pesan' && <AdminPesan />}
            {activeTab === 'identitas' && <AdminIdentitas />}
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
