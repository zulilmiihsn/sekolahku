'use client'

import { MapPin } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'
import type { MapStyleMode } from '../app/utils/defaults'

const PetaSekolah = dynamic(() => import('./PetaSekolah'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-80 sm:h-96 bg-slate-100 animate-pulse flex items-center justify-center text-sm text-slate-600">
      Memuat peta lokasi...
    </div>
  ),
})

interface LazyPetaSekolahProps {
  lat: number
  lng: number
  alamat?: string
  siteName?: string
  defaultStyle?: MapStyleMode
}

/** Defers Leaflet map bundle download until the location section enters the viewport. */
export default function LazyPetaSekolah({
  lat,
  lng,
  alamat,
  siteName,
  defaultStyle,
}: LazyPetaSekolahProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [shouldLoad, setShouldLoad] = useState(false)

  useEffect(() => {
    const node = containerRef.current
    if (!node || typeof IntersectionObserver === 'undefined') {
      setShouldLoad(true)
      return
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShouldLoad(true)
          observer.disconnect()
        }
      },
      { rootMargin: '200px' }
    )

    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={containerRef} className="w-full">
      {shouldLoad ? (
        <PetaSekolah
          lat={lat}
          lng={lng}
          alamat={alamat}
          siteName={siteName}
          defaultStyle={defaultStyle}
        />
      ) : (
        <div className="w-full h-80 sm:h-96 bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-600">
          <MapPin className="w-6 h-6 text-primary" aria-hidden="true" />
          <span className="text-sm">Peta akan dimuat otomatis saat ditampilkan</span>
        </div>
      )}
    </div>
  )
}
