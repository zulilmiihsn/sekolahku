'use client'

import { MessageCircle } from 'lucide-react'

interface WhatsAppButtonProps {
  phone?: string
  siteName?: string
}

export default function WhatsAppButton({ phone, siteName }: WhatsAppButtonProps) {
  const digits = (phone || '').replace(/\D/g, '')
  if (digits.length < 9) return null

  const normalized = digits.startsWith('0') ? `62${digits.slice(1)}` : digits
  const message = encodeURIComponent(
    `Halo Admin ${siteName || 'Sekolah'}, saya ingin menanyakan informasi pendaftaran dan profil sekolah.`
  )
  const href = `https://wa.me/${normalized}?text=${message}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tanya Admin via WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-emerald-700 hover:bg-emerald-800 text-white px-4 py-3 shadow-lg transition-all duration-200 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2"
    >
      <MessageCircle className="w-5 h-5" aria-hidden="true" />
      <span className="hidden sm:inline text-sm font-semibold">Tanya Admin</span>
    </a>
  )
}
