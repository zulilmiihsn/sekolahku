'use client'

import { Check, ChevronDown, SlidersHorizontal } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'

export interface FilterOption {
  value: string
  label: string
  count?: number
}

interface ResponsiveFilterBarProps {
  options: FilterOption[]
  value: string
  onChange: (value: string) => void
  label?: string
  /** Max pill tabs before switching to custom dropdown even on desktop. */
  maxDesktopTabs?: number
  align?: 'start' | 'center'
  className?: string
}

/**
 * Renders a clean custom-styled dropdown on mobile (and on desktop when option count exceeds
 * `maxDesktopTabs`) to avoid cramped multi-row tab bars, while keeping compact inline pills on desktop.
 */
export default function ResponsiveFilterBar({
  options,
  value,
  onChange,
  label = 'Filter',
  maxDesktopTabs = 6,
  align = 'start',
  className = '',
}: ResponsiveFilterBarProps) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const listboxId = useId()

  const active = options.find((opt) => opt.value === value) ?? options[0]
  const forceDropdownAlways = options.length > maxDesktopTabs

  useEffect(() => {
    if (!open) return
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (options.length <= 1) return null

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      {/* Custom Dropdown (always on mobile; also on desktop if many options) */}
      <div className={forceDropdownAlways ? 'block' : 'sm:hidden'}>
        <button
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={`${label}: ${active?.label ?? ''}`}
          onClick={() => setOpen((prev) => !prev)}
          className="w-full sm:w-auto sm:min-w-[210px] inline-flex items-center justify-between gap-3 px-3.5 py-2.5 min-h-[42px] rounded-xl bg-white border border-slate-200 shadow-sm text-sm font-semibold text-slate-800 hover:border-primary/40 focus:outline-none focus:ring-2 focus:ring-primary transition-colors"
        >
          <span className="inline-flex items-center gap-2 min-w-0">
            <SlidersHorizontal className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
            <span className="truncate capitalize">{active?.label}</span>
            {active?.count !== undefined && (
              <span className="px-1.5 py-0.5 rounded-md bg-primary/10 text-primary text-[11px] font-bold tabular-nums">
                {active.count}
              </span>
            )}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 flex-shrink-0 transition-transform duration-150 ${
              open ? 'rotate-180 text-primary' : ''
            }`}
            aria-hidden="true"
          />
        </button>

        {open && (
          <div
            id={listboxId}
            role="menu"
            aria-label={label}
            className="absolute left-0 right-0 sm:right-auto sm:min-w-[230px] mt-1.5 z-30 rounded-xl bg-white border border-slate-200 shadow-lg py-1.5 max-h-64 overflow-y-auto"
          >
            {options.map((opt) => {
              const selected = opt.value === value
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  onClick={() => {
                    onChange(opt.value)
                    setOpen(false)
                  }}
                  className={`w-full px-3.5 py-2.5 text-left text-sm flex items-center justify-between gap-3 transition-colors ${
                    selected
                      ? 'bg-primary/10 text-primary font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="inline-flex items-center gap-2 min-w-0">
                    <span className="truncate capitalize">{opt.label}</span>
                    {opt.count !== undefined && (
                      <span
                        className={`text-xs tabular-nums ${
                          selected ? 'text-primary/80' : 'text-slate-400'
                        }`}
                      >
                        ({opt.count})
                      </span>
                    )}
                  </span>
                  {selected && (
                    <Check className="w-4 h-4 text-primary flex-shrink-0" aria-hidden="true" />
                  )}
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Compact Desktop Tabs (only when options fit comfortably) */}
      {!forceDropdownAlways && (
        <div
          className={`hidden sm:flex flex-wrap gap-1.5 ${
            align === 'center' ? 'justify-center' : 'justify-start'
          }`}
        >
          {options.map((opt) => {
            const selected = opt.value === value
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={selected}
                onClick={() => onChange(opt.value)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold capitalize transition-colors ${
                  selected
                    ? 'bg-primary text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-primary/40 hover:text-primary'
                }`}
              >
                {opt.label}
                {opt.count !== undefined ? ` (${opt.count})` : ''}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
