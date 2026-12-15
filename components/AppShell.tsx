'use client'

import { usePathname } from 'next/navigation'
import type { KontakInfo } from '../app/utils/queries'
import Footer, { type FooterIdentitasMeta, type SocialLinksConfig } from './Footer'
import Navbar from './Navbar'
import WhatsAppButton from './WhatsAppButton'

interface AppShellProps {
  children: React.ReactNode
  siteName: string
  kontak: KontakInfo
  whatsapp?: string
  socials?: SocialLinksConfig
  identitas?: FooterIdentitasMeta
}

export default function AppShell({
  children,
  siteName,
  kontak,
  whatsapp,
  socials,
  identitas,
}: AppShellProps) {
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
      <div className="no-print">
        <Navbar initialSiteName={siteName} />
      </div>
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <div className="no-print">
        <Footer
          initialSiteName={siteName}
          initialKontak={kontak}
          initialSocials={socials}
          initialIdentitas={identitas}
        />
        <WhatsAppButton phone={whatsapp} siteName={siteName} />
      </div>
    </div>
  )
}
