'use client'

import L from 'leaflet'
import { Crosshair } from 'lucide-react'
import { useMemo, useState } from 'react'
import { MapContainer, Marker, Popup, TileLayer, useMap } from 'react-leaflet'
import type { MapStyleMode } from '../app/utils/defaults'
import 'leaflet/dist/leaflet.css'

interface PetaSekolahProps {
  lat?: number
  lng?: number
  alamat?: string
  siteName?: string
  defaultStyle?: MapStyleMode
}

const TILE_CONFIG: Record<MapStyleMode, { label: string; url: string; attribution: string }> = {
  tema: {
    label: 'Tema',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  gelap: {
    label: 'Gelap',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  monokrom: {
    label: 'Monokrom',
    url: 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
  },
  standar: {
    label: 'Standar',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  },
}

const STYLE_MODES: MapStyleMode[] = ['tema', 'gelap', 'monokrom', 'standar']

function RecenterControl({ lat, lng }: { lat: number; lng: number }) {
  const map = useMap()
  return (
    <button
      type="button"
      onClick={() => map.flyTo([lat, lng], 16, { duration: 0.75 })}
      aria-label="Pusatkan peta ke lokasi sekolah"
      title="Pusatkan ke lokasi sekolah"
      className="absolute bottom-3 left-3 z-[500] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/95 backdrop-blur-sm border border-slate-200/90 text-xs font-semibold text-slate-800 hover:bg-primary hover:text-white hover:border-primary shadow-sm transition-colors active:scale-[0.97]"
    >
      <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
      <span>Pusatkan</span>
    </button>
  )
}

/**
 * Theme-adaptive interactive school map: pin, hover controls, popup accents,
 * and tile color wash automatically harmonize with the active site CSS theme.
 */
export default function PetaSekolah({
  lat = -6.2,
  lng = 106.816666,
  alamat = '',
  siteName = 'Lokasi Sekolah',
  defaultStyle = 'tema',
}: PetaSekolahProps) {
  const [styleMode, setStyleMode] = useState<MapStyleMode>(defaultStyle)

  // Inline SVG pin rendered via CSS custom properties so it tracks live theme changes
  const markerIcon = useMemo(
    () =>
      L.divIcon({
        className: 'school-pin-wrapper',
        iconSize: [40, 48],
        iconAnchor: [20, 44],
        popupAnchor: [0, -40],
        html: `
          <div style="position:relative;width:40px;height:48px;display:flex;align-items:center;justify-content:center;">
            <span class="school-pin-pulse" style="position:absolute;bottom:2px;width:20px;height:20px;border-radius:9999px;background:var(--color-primary);"></span>
            <svg width="36" height="44" viewBox="0 0 36 44" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:relative;filter:drop-shadow(0 6px 10px rgba(8,28,46,0.28));">
              <path d="M18 1C8.611 1 1 8.611 1 18c0 12.25 14.55 23.68 16.21 24.94a1.3 1.3 0 0 0 1.58 0C20.45 41.68 35 30.25 35 18 35 8.611 27.389 1 18 1Z" fill="var(--color-primary)" stroke="#ffffff" stroke-width="2"/>
              <circle cx="18" cy="17.5" r="6.2" fill="#ffffff"/>
              <circle cx="18" cy="17.5" r="2.6" fill="var(--color-brand-dark)"/>
            </svg>
          </div>
        `,
      }),
    []
  )

  const activeTile = TILE_CONFIG[styleMode] || TILE_CONFIG.tema

  return (
    <div
      className={`school-map map-mode-${styleMode} w-full h-80 sm:h-96 overflow-hidden relative bg-slate-100`}
    >
      <MapContainer
        center={[lat, lng]}
        zoom={16}
        scrollWheelZoom={false}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer key={styleMode} attribution={activeTile.attribution} url={activeTile.url} />
        <Marker position={[lat, lng]} icon={markerIcon}>
          <Popup>
            <div className="space-y-1 min-w-[160px]">
              <p className="font-bold text-slate-900 text-xs sm:text-sm m-0">{siteName}</p>
              {alamat && <p className="text-slate-600 text-xs leading-snug m-0">{alamat}</p>}
            </div>
          </Popup>
        </Marker>
        <RecenterControl lat={lat} lng={lng} />
      </MapContainer>

      {/* Theme color harmonization wash (locked to active --color-primary / --color-brand-dark) */}
      {styleMode === 'tema' && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[400]"
            style={{
              backgroundColor: 'var(--color-primary)',
              mixBlendMode: 'color',
              opacity: 0.58,
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[400]"
            style={{
              backgroundColor: 'var(--color-primary)',
              mixBlendMode: 'soft-light',
              opacity: 0.24,
            }}
          />
        </>
      )}

      {styleMode === 'gelap' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[400]"
          style={{
            backgroundColor: 'var(--color-primary)',
            mixBlendMode: 'color',
            opacity: 0.48,
          }}
        />
      )}

      {/* Interactive Style Switcher (never collides with top-left zoom on narrow phones) */}
      <fieldset
        aria-label="Pilih gaya tampilan peta"
        className="absolute top-3 right-3 z-[500] max-w-[calc(100%-64px)] overflow-x-auto scrollbar-hide inline-flex items-center gap-0.5 p-1 rounded-xl bg-white/95 backdrop-blur-sm border border-slate-200/90 shadow-sm"
      >
        {STYLE_MODES.map((mode) => {
          const active = styleMode === mode
          return (
            <button
              key={mode}
              type="button"
              aria-pressed={active}
              onClick={() => setStyleMode(mode)}
              className={`px-2 sm:px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-semibold whitespace-nowrap transition-colors ${
                active
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-slate-600 hover:text-primary hover:bg-slate-100'
              }`}
            >
              {TILE_CONFIG[mode].label}
            </button>
          )
        })}
      </fieldset>
    </div>
  )
}
