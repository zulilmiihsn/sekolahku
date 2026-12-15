'use client'

import { MapPin } from 'lucide-react'
import dynamic from 'next/dynamic'
import { useEffect, useRef, useState } from 'react'

const PetaSekolah = dynamic(() => import('./PetaSekolah'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-72 rounded-2xl bg-gray-100 animate-pulse flex items-center justify-center text-sm text-gray-700">
      Memuat peta lokasi...
    </div>
  ),
})

interface LazyPetaSekolahProps {
  lat: number
  lng: number
  alamat?: string
}

/** Defers Leaflet map bundle download until the location section enters the viewport. */
export default function LazyPetaSekolah({ lat, lng, alamat }: LazyPetaSekolahProps) {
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
        <PetaSekolah lat={lat} lng={lng} alamat={alamat} />
      ) : (
        <div className="w-full h-72 rounded-2xl bg-gray-100 flex flex-col items-center justify-center gap-2 text-gray-700">
          <MapPin className="w-6 h-6 text-primary" aria-hidden="true" />
          <span className="text-sm">Peta akan dimuat otomatis saat ditampilkan</span>
        </div>
      )}
    </div>
  )
}
