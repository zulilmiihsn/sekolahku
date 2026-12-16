'use client'

import { ChevronDown, Menu, Search, X } from 'lucide-react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useFocusTrap } from '../app/utils/useFocusTrap'
import SchoolLogoMark from './SchoolLogoMark'

const GlobalSearchModal = dynamic(() => import('./GlobalSearchModal'), { ssr: false })

interface NavLinkItem {
  href: string
  label: string
}

interface NavGroup {
  key: 'profil' | 'akademik'
  label: string
  items: NavLinkItem[]
}

const NAV_GROUPS: NavGroup[] = [
  {
    key: 'profil',
    label: 'Profil',
    items: [
      { href: '/tentang', label: 'Tentang Sekolah' },
      { href: '/guru', label: 'Struktur & Guru' },
      { href: '/fasilitas', label: 'Fasilitas' },
      { href: '/prestasi', label: 'Prestasi' },
    ],
  },
  {
    key: 'akademik',
    label: 'Akademik',
    items: [
      { href: '/program', label: 'Program Unggulan' },
      { href: '/ekstrakurikuler', label: 'Ekstrakurikuler' },
      { href: '/dokumen', label: 'Agenda & Dokumen' },
      { href: '/tanya-jawab', label: 'Tanya Jawab (FAQ)' },
    ],
  },
]

const DIRECT_LINKS: NavLinkItem[] = [
  { href: '/berita', label: 'Berita' },
  { href: '/galeri', label: 'Galeri' },
]

function isActivePath(pathname: string | null, href: string): boolean {
  if (!pathname) return false
  if (href === '/') return pathname === '/'
  return pathname === href || pathname.startsWith(`${href}/`)
}

export default function Navbar({
  initialSiteName = 'Sekolah Modern',
  logoUrl,
}: {
  initialSiteName?: string
  logoUrl?: string
}) {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)
  const mobileMenuRef = useRef<HTMLDivElement>(null)
  const prevPathRef = useRef(pathname)
  const siteName = initialSiteName
  const closeMobileMenu = useCallback(() => setIsOpen(false), [])

  useFocusTrap(mobileMenuRef, isOpen, closeMobileMenu)

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsOpen(false)
        setOpenDropdown(null)
        setSearchOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [])

  useEffect(() => {
    if (prevPathRef.current !== pathname) {
      prevPathRef.current = pathname
      setIsOpen(false)
      setOpenDropdown(null)
    }
  }, [pathname])

  useEffect(() => {
    if (!openDropdown) return

    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenDropdown(null)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpenDropdown(null)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openDropdown])

  const homeActive = isActivePath(pathname, '/')

  return (
    <nav
      ref={navRef}
      className="bg-white/95 backdrop-blur-xl border-b border-slate-200/80 sticky top-0 z-50"
      aria-label="Navigasi utama"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16 sm:h-20">
          <div className="flex-shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 group focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-lg pr-1"
              aria-label={`Beranda - ${siteName}`}
            >
              <SchoolLogoMark
                logoUrl={logoUrl}
                alt={`Logo ${siteName}`}
                className="w-8 h-8 text-primary group-hover:text-accent transition-colors flex-shrink-0"
              />
              <span className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 group-hover:text-primary transition-colors">
                {siteName}
              </span>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-1">
            <Link
              href="/"
              aria-current={homeActive ? 'page' : undefined}
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                homeActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-slate-600 hover:text-primary hover:bg-slate-50'
              }`}
            >
              Beranda
            </Link>

            {NAV_GROUPS.map((group) => {
              const groupActive = group.items.some((item) => isActivePath(pathname, item.href))
              const expanded = openDropdown === group.key
              return (
                <div key={group.key} className="relative">
                  <button
                    type="button"
                    aria-expanded={expanded}
                    aria-haspopup="menu"
                    onClick={() => setOpenDropdown(expanded ? null : group.key)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                      groupActive || expanded
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-slate-600 hover:text-primary hover:bg-slate-50'
                    }`}
                  >
                    {group.label}
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        expanded ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {expanded && (
                    <div
                      role="menu"
                      className="absolute left-0 mt-2 w-56 rounded-xl bg-white shadow-lg border border-slate-200/80 py-1.5 z-50"
                    >
                      {group.items.map((item) => {
                        const active = isActivePath(pathname, item.href)
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            role="menuitem"
                            aria-current={active ? 'page' : undefined}
                            onClick={() => setOpenDropdown(null)}
                            className={`block px-4 py-2.5 text-sm transition-colors ${
                              active
                                ? 'bg-primary/10 text-primary font-semibold'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                            }`}
                          >
                            {item.label}
                          </Link>
                        )
                      })}
                    </div>
                  )}
                </div>
              )
            })}

            {DIRECT_LINKS.map((link) => {
              const active = isActivePath(pathname, link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
                    active
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-slate-600 hover:text-primary hover:bg-slate-50'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
          </div>

          {/* Desktop Search + CTA */}
          <div className="hidden lg:flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Cari di situs sekolah"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/80 text-slate-600 hover:border-primary/40 hover:text-primary text-xs font-medium transition-colors"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Cari</span>
              <kbd className="hidden xl:inline-block px-1.5 py-0.5 rounded bg-white border border-slate-200 text-[10px] font-mono text-slate-400">
                Ctrl K
              </kbd>
            </button>
            <Link
              href="/pendaftaran"
              aria-current={isActivePath(pathname, '/pendaftaran') ? 'page' : undefined}
              className="bg-primary text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-accent transition-all duration-200 active:scale-[0.98] shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Daftar PPDB
            </Link>
          </div>

          {/* Mobile search + menu buttons */}
          <div className="lg:hidden flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false)
                setSearchOpen(true)
              }}
              className="text-slate-600 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary p-2 rounded-lg hover:bg-slate-50 transition-colors duration-200 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Cari di situs sekolah"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="text-slate-600 hover:text-primary focus:outline-none focus:ring-2 focus:ring-primary p-2 rounded-lg hover:bg-slate-50 transition-colors duration-200 min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label={isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div
          ref={mobileMenuRef}
          id="mobile-menu"
          className="lg:hidden bg-white border-t border-slate-200/80 fixed inset-x-0 top-16 sm:top-20 bottom-0 overflow-y-auto z-40"
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi mobile"
        >
          <div className="px-4 pt-5 pb-8 space-y-5">
            <Link
              href="/"
              aria-current={homeActive ? 'page' : undefined}
              onClick={() => setIsOpen(false)}
              className={`block px-4 py-3 rounded-xl text-base font-medium min-h-[44px] flex items-center ${
                homeActive
                  ? 'bg-primary/10 text-primary font-semibold'
                  : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
              }`}
            >
              Beranda
            </Link>

            {NAV_GROUPS.map((group) => (
              <div key={group.key} className="space-y-1">
                <p className="px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const active = isActivePath(pathname, item.href)
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={() => setIsOpen(false)}
                      className={`block px-4 py-3 rounded-xl text-base font-medium min-h-[44px] flex items-center ${
                        active
                          ? 'bg-primary/10 text-primary font-semibold'
                          : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                      }`}
                    >
                      {item.label}
                    </Link>
                  )
                })}
              </div>
            ))}

            <div className="space-y-1">
              <p className="px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">
                Informasi
              </p>
              {DIRECT_LINKS.map((link) => {
                const active = isActivePath(pathname, link.href)
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? 'page' : undefined}
                    onClick={() => setIsOpen(false)}
                    className={`block px-4 py-3 rounded-xl text-base font-medium min-h-[44px] flex items-center ${
                      active
                        ? 'bg-primary/10 text-primary font-semibold'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-primary'
                    }`}
                  >
                    {link.label}
                  </Link>
                )
              })}
            </div>

            <div className="pt-4 border-t border-slate-100">
              <Link
                href="/pendaftaran"
                onClick={() => setIsOpen(false)}
                className="block bg-primary text-white px-4 py-3 rounded-xl text-base font-semibold text-center hover:bg-accent active:scale-[0.98] transition-all duration-200 min-h-[44px] flex items-center justify-center"
              >
                Daftar PPDB Sekarang
              </Link>
            </div>
          </div>
        </div>
      )}
      {searchOpen && <GlobalSearchModal onClose={() => setSearchOpen(false)} />}
    </nav>
  )
}
