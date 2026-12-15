'use client'

import Link from 'next/link'
import { motion, useAnimation } from 'framer-motion'
import { School } from 'lucide-react'

interface HeroProps {
  initialSiteName?: string
}

export default function Hero({ initialSiteName = 'Sekolah Modern' }: HeroProps) {
  const controls = useAnimation()

  const handleHoverStart = () => {
    void controls.start({
      y: [-4, -24, 0],
      rotate: [0, 360, 0],
      transition: {
        times: [0, 0.6, 1],
        duration: 0.7,
        ease: 'easeInOut',
      },
    })
  }

  const handleHoverEnd = () => {
    controls.stop()
    controls.set({ y: 0, rotate: 0 })
  }

  return (
    <section className="relative flex flex-col items-center justify-center min-h-[85dvh] sm:min-h-[90dvh] overflow-hidden px-4 sm:px-6 lg:px-8">
      <div aria-hidden="true" className="absolute inset-0 -z-10 pointer-events-none">
        <div className="absolute left-1/2 top-1/3 w-[360px] sm:w-[560px] h-[220px] sm:h-[360px] -translate-x-1/2 rounded-full blur-3xl opacity-45 bg-gradient-to-tr from-primary/60 via-accent/50 to-sky-200 animate-aurora" />
        <div className="absolute right-1/4 top-1/2 w-[180px] sm:w-[280px] h-[110px] sm:h-[180px] rounded-full blur-2xl opacity-35 bg-gradient-to-tr from-accent/50 via-primary/40 to-sky-100 animate-aurora2" />
      </div>

      <div className="-translate-y-4 sm:-translate-y-8 max-w-6xl mx-auto text-center">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight mb-4 sm:mb-6">
          <span className="block">Selamat Datang di</span>
          <span className="bg-gradient-to-tr from-primary via-accent to-primary bg-clip-text text-transparent">
            {initialSiteName}
          </span>
        </h1>

        <p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-center text-text/80 max-w-sm sm:max-w-md md:max-w-2xl mx-auto leading-relaxed">
          Website profil sekolah dengan informasi akademik, fasilitas, dan kegiatan siswa yang terpadu.
        </p>

        <div className="flex justify-center mt-8 sm:mt-10">
          <Link
            href="/tentang"
            className="px-6 sm:px-8 py-3 sm:py-4 rounded-full bg-primary text-white font-semibold shadow-lg hover:bg-accent active:scale-[0.98] transition-all duration-200 relative inline-flex items-center text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            onMouseEnter={handleHoverStart}
            onMouseLeave={handleHoverEnd}
            aria-label="Pelajari lebih lanjut tentang sekolah kami"
          >
            Tentang Kami
            <motion.span
              className="absolute -top-1 -right-1 sm:-top-2 sm:-right-2 bg-white/95 rounded-full shadow-md p-1 flex items-center justify-center z-10"
              animate={controls}
              initial={{ y: 0, rotate: 0 }}
              style={{ originX: 0.5, originY: 0.5 }}
              aria-hidden="true"
            >
              <School className="w-4 h-4 sm:w-5 sm:h-5 text-primary" />
            </motion.span>
          </Link>
        </div>
      </div>
    </section>
  )
}
