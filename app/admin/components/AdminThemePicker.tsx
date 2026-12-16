'use client'

import { MapPin, RotateCcw, Sparkles } from 'lucide-react'
import type { MapStyleMode } from '../../utils/defaults'
import {
  DEFAULT_THEME,
  deriveThemePalette,
  sanitizeHexColor,
  THEME_PRESETS,
} from '../../utils/themeHelpers'
import { AdminButton } from './KomponenForm'

interface ThemeValues {
  temaPrimary: string
  temaAccent: string
  temaDark: string
  petaGaya: MapStyleMode
}

interface AdminThemePickerProps {
  temaPrimary: string
  temaAccent: string
  temaDark: string
  petaGaya: MapStyleMode
  onChange: (patch: Partial<ThemeValues>) => void
}

const MAP_STYLE_OPTIONS: Array<{
  id: MapStyleMode
  label: string
  hint: string
}> = [
  { id: 'tema', label: 'Ikuti Warna Tema', hint: 'Peta otomatis senada warna utama web' },
  { id: 'gelap', label: 'Gelap Elegan', hint: 'Permukaan gelap selaras warna tema' },
  { id: 'monokrom', label: 'Monokrom Bersih', hint: 'Abu-abu netral dengan pin warna tema' },
  { id: 'standar', label: 'Peta Jalan Standar', hint: 'Warna asli OpenStreetMap + pin tema' },
]

const THEME_FIELDS = [
  {
    key: 'temaPrimary' as const,
    label: 'Warna Utama (Primary)',
    fallback: DEFAULT_THEME.primary,
    hint: 'Tombol utama, aksen judul, menu aktif',
  },
  {
    key: 'temaAccent' as const,
    label: 'Warna Aksen (Hover)',
    fallback: DEFAULT_THEME.accent,
    hint: 'Hover tombol, sorotan link & badge',
  },
  {
    key: 'temaDark' as const,
    label: 'Warna Gelap (Footer & Kop)',
    fallback: DEFAULT_THEME.dark,
    hint: 'Footer, kartu pimpinan, kop surat PDF',
  },
] as const

export default function AdminThemePicker({
  temaPrimary,
  temaAccent,
  temaDark,
  petaGaya,
  onChange,
}: AdminThemePickerProps) {
  const values = { temaPrimary, temaAccent, temaDark }
  const safePrimary = sanitizeHexColor(temaPrimary, DEFAULT_THEME.primary)
  const safeAccent = sanitizeHexColor(temaAccent, DEFAULT_THEME.accent)
  const safeDark = sanitizeHexColor(temaDark, DEFAULT_THEME.dark)

  return (
    <div className="space-y-5">
      {/* Curated Presets */}
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-2">Preset Cepat</p>
        <div className="flex flex-wrap gap-2">
          {THEME_PRESETS.map((preset) => {
            const isSelected =
              safePrimary === preset.primary &&
              safeAccent === preset.accent &&
              safeDark === preset.dark
            return (
              <button
                key={preset.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() =>
                  onChange({
                    temaPrimary: preset.primary,
                    temaAccent: preset.accent,
                    temaDark: preset.dark,
                  })
                }
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                <span className="inline-flex items-center -space-x-1" aria-hidden="true">
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: preset.primary }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: preset.accent }}
                  />
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white shadow-sm"
                    style={{ backgroundColor: preset.dark }}
                  />
                </span>
                <span>{preset.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 3 Free Custom Color Pickers */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {THEME_FIELDS.map((field) => {
          const safeVal = sanitizeHexColor(values[field.key], field.fallback)
          return (
            <div
              key={field.key}
              className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
            >
              <label
                htmlFor={`theme-${field.key}`}
                className="block text-xs font-semibold text-slate-800"
              >
                {field.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  id={`theme-${field.key}`}
                  type="color"
                  value={safeVal}
                  onChange={(e) => onChange({ [field.key]: e.target.value })}
                  className="w-10 h-10 rounded-lg border border-slate-300 bg-white p-0.5 cursor-pointer flex-shrink-0"
                />
                <input
                  type="text"
                  aria-label={`Kode hex ${field.label}`}
                  value={values[field.key]}
                  onChange={(e) => onChange({ [field.key]: e.target.value })}
                  placeholder={field.fallback}
                  maxLength={7}
                  className="w-full px-2.5 py-2 rounded-lg border border-slate-300 bg-white font-mono text-xs text-slate-800 uppercase focus:ring-2 focus:ring-primary focus:border-transparent"
                />
              </div>
              <p className="text-[11px] text-slate-500">{field.hint}</p>
            </div>
          )
        })}
      </div>

      {/* Harmonize & Reset Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <AdminButton
          type="button"
          variant="outline"
          size="sm"
          icon={Sparkles}
          onClick={() => {
            const derived = deriveThemePalette(temaPrimary)
            onChange({
              temaPrimary: derived.primary,
              temaAccent: derived.accent,
              temaDark: derived.dark,
            })
          }}
        >
          Sesuaikan Aksen &amp; Gelap Otomatis
        </AdminButton>
        <AdminButton
          type="button"
          variant="secondary"
          size="sm"
          icon={RotateCcw}
          onClick={() =>
            onChange({
              temaPrimary: DEFAULT_THEME.primary,
              temaAccent: DEFAULT_THEME.accent,
              temaDark: DEFAULT_THEME.dark,
              petaGaya: 'tema',
            })
          }
        >
          Reset Default
        </AdminButton>
      </div>

      {/* Live Theme Preview Strip */}
      <div className="rounded-xl border border-slate-200 overflow-hidden">
        <div className="bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-1 h-5 rounded-full" style={{ backgroundColor: safePrimary }} />
            <span className="text-xs font-bold text-slate-900">Pratinjau Warna Aktif</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold"
              style={{ backgroundColor: safePrimary }}
            >
              Tombol Utama
            </span>
            <span
              className="px-3 py-1.5 rounded-lg text-white text-xs font-semibold"
              style={{ backgroundColor: safeAccent }}
            >
              Aksen / Hover
            </span>
          </div>
        </div>
        <div
          className="px-4 py-2.5 text-white text-xs flex items-center justify-between"
          style={{ backgroundColor: safeDark }}
        >
          <span className="font-semibold">Footer &amp; Kartu Pimpinan</span>
          <span className="text-white/75 font-mono text-[11px]">{safeDark}</span>
        </div>
      </div>

      {/* Default Map Style Selector (Follows Active Theme Color) */}
      <div className="pt-2 space-y-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-primary" aria-hidden="true" />
          <p className="text-xs font-semibold text-slate-700">
            Gaya Peta Lokasi Beranda (Otomatis Mengikuti Warna Tema)
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {MAP_STYLE_OPTIONS.map((opt) => {
            const selected = (petaGaya || 'tema') === opt.id
            const previewBg =
              opt.id === 'tema'
                ? `${safePrimary}1f`
                : opt.id === 'gelap'
                  ? safeDark
                  : opt.id === 'monokrom'
                    ? '#e2e8f0'
                    : '#dcfce7'
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange({ petaGaya: opt.id })}
                className={`text-left p-3 rounded-xl border transition-colors ${
                  selected
                    ? 'border-primary bg-primary/5 ring-1 ring-primary/30'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div
                  className="h-9 rounded-lg mb-2 flex items-center justify-center border border-black/5"
                  style={{ backgroundColor: previewBg }}
                  aria-hidden="true"
                >
                  <span
                    className="w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm"
                    style={{ backgroundColor: safePrimary }}
                  />
                </div>
                <p className="text-xs font-bold text-slate-900">{opt.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">{opt.hint}</p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
