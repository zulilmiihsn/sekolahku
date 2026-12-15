'use client'

import { usePathname } from 'next/navigation'
import type { ReactNode } from 'react'

interface AppShellProps {
  header: ReactNode
  footer: ReactNode
  children: ReactNode
}

/**
 * Keeps Footer and WhatsAppButton as zero-JS Server Components by receiving them as ReactNode slots
 * from RootLayout instead of importing them into the client module graph.
 */
export default function AppShell({ header, footer, children }: AppShellProps) {
  const pathname = usePathname()
  const isAdmin = pathname?.startsWith('/admin')

  if (isAdmin) {
    return <>{children}</>
  }

  return (
    <div className="min-h-[100dvh] flex flex-col">
      <a href="#main-content" className="skip-link no-print">
        Lewati ke konten utama
      </a>
      <div className="no-print">{header}</div>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <div className="no-print">{footer}</div>
    </div>
  )
}
