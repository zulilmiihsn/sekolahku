'use client'

import { Check, Link2, MessageCircle, Printer } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

interface BeritaShareBarProps {
  title: string
  path: string
}

export default function BeritaShareBar({ title, path }: BeritaShareBarProps) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const markCopied = () => {
    setCopied(true)
    if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    timerRef.current = window.setTimeout(() => {
      setCopied(false)
      timerRef.current = null
    }, 2000)
  }

  const getShareUrl = () => {
    if (typeof window === 'undefined') return path
    return `${window.location.origin}${path}`
  }

  const handleCopy = async () => {
    const url = getShareUrl()
    try {
      await navigator.clipboard.writeText(url)
      markCopied()
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = url
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      markCopied()
    }
  }

  const handleWhatsApp = () => {
    const url = getShareUrl()
    const text = `${title}\n${url}`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="no-print flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleWhatsApp}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 text-white hover:bg-emerald-800 text-xs font-semibold transition-colors active:scale-[0.98]"
      >
        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
        Bagikan ke WhatsApp
      </button>

      <button
        type="button"
        onClick={() => {
          void handleCopy()
        }}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary/50 hover:text-primary text-xs font-semibold transition-colors active:scale-[0.98]"
      >
        {copied ? (
          <>
            <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Tautan Tersalin
          </>
        ) : (
          <>
            <Link2 className="w-3.5 h-3.5" aria-hidden="true" />
            Salin Tautan
          </>
        )}
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:border-primary/50 hover:text-primary text-xs font-semibold transition-colors active:scale-[0.98]"
      >
        <Printer className="w-3.5 h-3.5" aria-hidden="true" />
        Cetak
      </button>
    </div>
  )
}
