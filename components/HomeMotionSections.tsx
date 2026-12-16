'use client'

import { ChevronLeft, ChevronRight } from 'lucide-react'
import { type ReactNode, useCallback, useEffect, useRef, useState } from 'react'
import type { TestimoniItem } from '../app/utils/defaults'
import { getInitials } from '../app/utils/urlHelpers'

interface InstitutionalMarqueeProps {
  items: string[]
}

/**
 * Calm, dignified typographic ribbon (40s cycle, pause on hover/focus,
 * static under `prefers-reduced-motion`). Zero neon or flashy effects.
 */
export function InstitutionalMarquee({ items }: InstitutionalMarqueeProps) {
  const clean = items.map((s) => s.trim()).filter(Boolean)
  if (clean.length === 0) return null

  const renderSequence = (copyKey: 'a' | 'b') => (
    <div className="flex items-center shrink-0" aria-hidden={copyKey === 'b' ? 'true' : undefined}>
      {clean.map((label) => (
        <span
          key={`${copyKey}-${label}`}
          className="inline-flex items-center gap-6 px-6 text-xs sm:text-sm font-medium text-slate-600 whitespace-nowrap"
        >
          <span>{label}</span>
          <span className="w-1 h-1 rounded-full bg-primary/45 flex-shrink-0" aria-hidden="true" />
        </span>
      ))}
    </div>
  )

  return (
    <section
      className="marquee-shell relative overflow-hidden bg-slate-50 border-b border-slate-200/80 py-3.5 select-none"
      aria-label="Highlight keunggulan sekolah"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-20 bg-gradient-to-r from-slate-50 to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-20 bg-gradient-to-l from-slate-50 to-transparent z-10"
      />
      <div className="marquee-track">
        {renderSequence('a')}
        {renderSequence('b')}
      </div>
    </section>
  )
}

interface StatMetric {
  label: string
  value: number
  suffix?: string
  caption: string
}

interface AnimatedStatsBandProps {
  siswa: number
  guru: number
  staff: number
  akreditasi: string
}

function CountUpNumber({
  target,
  active,
  suffix = '',
}: {
  target: number
  active: boolean
  suffix?: string
}) {
  const [display, setDisplay] = useState(target)
  const hasAnimated = useRef(false)

  useEffect(() => {
    if (!active || hasAnimated.current) return
    hasAnimated.current = true

    if (target <= 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(target)
      return
    }

    const duration = 1150
    const start = performance.now()
    let rafId = 0

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration)
      const eased = 1 - (1 - progress) ** 3
      setDisplay(Math.round(target * eased))
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick)
      }
    }

    setDisplay(0)
    rafId = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(rafId)
  }, [active, target])

  return (
    <span className="tabular-nums">
      {display.toLocaleString('id-ID')}
      {suffix}
    </span>
  )
}

/**
 * Institutional school figures band with smooth ease-out count-up when scrolled
 * into view and a subtle horizontal hairline accent sweep.
 */
export function AnimatedStatsBand({ siswa, guru, staff, akreditasi }: AnimatedStatsBandProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = sectionRef.current
    if (!el) return
    if (typeof IntersectionObserver === 'undefined') {
      setInView(true)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.25 }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const metrics: StatMetric[] = [
    {
      label: 'Peserta Didik Aktif',
      value: siswa > 0 ? siswa : 640,
      suffix: '+',
      caption: 'Terbina dalam iklim belajar disiplin',
    },
    {
      label: 'Tenaga Pendidik',
      value: guru > 0 ? guru : 48,
      caption: 'Guru bersertifikasi dan berpengalaman',
    },
    {
      label: 'Tenaga Kependidikan',
      value: staff > 0 ? staff : 16,
      caption: 'Layanan administrasi dan fasilitas kampus',
    },
  ]

  return (
    <section
      ref={sectionRef}
      aria-label="Statistik singkat sekolah"
      className="bg-white border-b border-slate-200/80 py-14 sm:py-16"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10">
          {metrics.map((metric, idx) => (
            <div key={metric.label} className="space-y-2">
              <p className="text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-slate-900 tracking-[-0.03em] leading-none">
                <CountUpNumber target={metric.value} active={inView} suffix={metric.suffix} />
              </p>
              <div
                aria-hidden="true"
                className="h-[2px] w-10 bg-primary origin-left transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{
                  transform: inView ? 'scaleX(1)' : 'scaleX(0.2)',
                  transitionDelay: `${idx * 100}ms`,
                }}
              />
              <p className="text-sm font-bold text-slate-800 pt-1">{metric.label}</p>
              <p className="text-xs text-slate-500 leading-relaxed">{metric.caption}</p>
            </div>
          ))}

          <div className="space-y-2">
            <p className="text-2xl sm:text-4xl lg:text-[2.6rem] font-extrabold text-primary tracking-[-0.03em] leading-none">
              {akreditasi.split(' ')[0] || 'A'}
            </p>
            <div
              aria-hidden="true"
              className="h-[2px] w-10 bg-primary origin-left transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transform: inView ? 'scaleX(1)' : 'scaleX(0.2)',
                transitionDelay: '300ms',
              }}
            />
            <p className="text-sm font-bold text-slate-800 pt-1">Akreditasi Sekolah</p>
            <p className="text-xs text-slate-500 leading-relaxed">
              {akreditasi || 'A (Unggul)'} standar nasional pendidikan
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Calm GPU-only scroll parallax layer (±10px counter-motion) for editorial
 * portrait frames. Disabled automatically under `prefers-reduced-motion`.
 */
export function ParallaxFrame({ children }: { children: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = containerRef.current
    const frame = frameRef.current
    if (!container || !frame) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0

    const update = () => {
      rafId = 0
      const rect = container.getBoundingClientRect()
      const viewportH = window.innerHeight || 800
      if (rect.bottom < 0 || rect.top > viewportH) return
      const centerOffset = (rect.top + rect.height / 2 - viewportH / 2) / viewportH
      const shift = Math.max(-12, Math.min(12, centerOffset * 18))
      frame.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
    }

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div ref={containerRef} className="relative group max-w-md mx-auto lg:max-w-none">
      <div
        ref={frameRef}
        aria-hidden="true"
        className="hidden sm:block absolute -bottom-3 -right-3 inset-0 rounded-2xl border border-primary/25 pointer-events-none will-change-transform"
      />
      {children}
    </div>
  )
}

/**
 * Formal auto-advancing editorial testimonial showcase with smooth cross-fade,
 * razor-thin progress hairline, hover/focus pause, and manual prev/next controls.
 */
export function TestimoniCarousel({ testimoni }: { testimoni: TestimoniItem[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const total = testimoni.length

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total)
  }, [total])

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total)
  }, [total])

  useEffect(() => {
    if (total <= 1 || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(goNext, 7000)
    return () => window.clearInterval(timer)
  }, [total, paused, goNext])

  if (total === 0) return null

  const active = testimoni[activeIndex] ?? testimoni[0]
  const sideItems = total > 1 ? testimoni.filter((_, idx) => idx !== activeIndex).slice(0, 2) : []

  return (
    <section
      aria-label="Daftar testimoni pilihan"
      aria-roledescription="carousel"
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      {/* Active Featured Quote */}
      <figure
        className={`rounded-2xl bg-brand-dark text-white p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8 sm:gap-10 relative overflow-hidden ${
          sideItems.length > 0 ? 'lg:col-span-7' : 'lg:col-span-12'
        }`}
      >
        <svg
          viewBox="0 0 64 48"
          className="w-20 h-16 text-white/[0.08] absolute top-6 right-6 pointer-events-none select-none"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M14 44C6.2 44 0 37.8 0 28.4 0 15.8 8.8 5.6 22.8 0l3.4 6.2C16.6 10.6 12.2 16 11.4 22.2c1.2-.4 2.4-.6 3.8-.6 6.8 0 12.2 5.2 12.2 11.8C27.4 39.4 21.6 44 14 44Zm36.6 0c-7.8 0-14-6.2-14-15.6C36.6 15.8 45.4 5.6 59.4 0l3.4 6.2c-9.6 4.4-14 9.8-14.8 16 1.2-.4 2.4-.6 3.8-.6 6.8 0 12.2 5.2 12.2 11.8C64 39.4 58.2 44 50.6 44Z" />
        </svg>

        <blockquote
          key={active.id}
          className="animate-quote-enter text-xl sm:text-2xl lg:text-[1.6rem] font-medium leading-[1.48] tracking-[-0.015em] text-white/95 relative z-10 min-h-[120px]"
        >
          &ldquo;{active.isi}&rdquo;
        </blockquote>

        <div className="pt-6 border-t border-white/15 flex flex-wrap items-center justify-between gap-4 relative z-10">
          <figcaption
            key={`cap-${active.id}`}
            className="animate-quote-enter flex items-center gap-4"
          >
            <div
              aria-hidden="true"
              className="w-11 h-11 rounded-full bg-white/10 border border-white/20 text-sky-200 font-bold text-sm flex items-center justify-center flex-shrink-0"
            >
              {getInitials(active.nama)}
            </div>
            <div>
              <div className="font-bold text-white text-base">{active.nama}</div>
              <div className="text-xs text-sky-200/80 mt-0.5">{active.peran}</div>
            </div>
          </figcaption>

          {total > 1 && (
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs text-white/60 tabular-nums mr-1">
                {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <button
                type="button"
                onClick={goPrev}
                aria-label="Testimoni sebelumnya"
                className="w-9 h-9 rounded-full border border-white/20 text-white/85 hover:bg-white hover:text-brand-dark transition-colors flex items-center justify-center active:scale-[0.96]"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Testimoni selanjutnya"
                className="w-9 h-9 rounded-full border border-white/20 text-white/85 hover:bg-white hover:text-brand-dark transition-colors flex items-center justify-center active:scale-[0.96]"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        {/* Calm auto-advance hairline progress indicator */}
        {total > 1 && !paused && (
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-0 right-0 h-[2.5px] bg-white/10 overflow-hidden"
          >
            <div
              key={`bar-${activeIndex}`}
              className="h-full w-full bg-sky-300 animate-progress-fill"
            />
          </div>
        )}
      </figure>

      {/* Secondary Clickable Queue Column */}
      {sideItems.length > 0 && (
        <div className="lg:col-span-5 flex flex-col gap-5">
          {sideItems.map((item) => {
            const targetIdx = testimoni.findIndex((t) => t.id === item.id)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (targetIdx >= 0) setActiveIndex(targetIdx)
                }}
                className="flex-1 text-left bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-7 lg:p-8 flex flex-col justify-between gap-5 sm:gap-6 transition-all duration-300 hover:border-primary/45 hover:-translate-y-0.5 active:scale-[0.99] focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <p className="text-slate-700 leading-[1.7] text-base sm:text-[1.05rem] line-clamp-4">
                  &ldquo;{item.isi}&rdquo;
                </p>
                <div className="pt-5 border-t border-slate-100 flex items-center gap-3.5 w-full">
                  <div
                    aria-hidden="true"
                    className="w-10 h-10 rounded-full bg-slate-100 text-brand-dark font-bold text-xs flex items-center justify-center flex-shrink-0"
                  >
                    {getInitials(item.nama)}
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-slate-900 text-sm sm:text-base truncate">
                      {item.nama}
                    </div>
                    <div className="text-xs text-slate-500 truncate">{item.peran}</div>
                  </div>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
