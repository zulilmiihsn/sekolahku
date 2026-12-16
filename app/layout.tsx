import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import AppShell from '../components/AppShell'
import { ErrorBoundary } from '../components/ErrorBoundary'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import SchoolJsonLd from '../components/SchoolJsonLd'
import ScrollProgressBar from '../components/ScrollProgressBar'
import WhatsAppButton from '../components/WhatsAppButton'
import { env } from './utils/env'
import { queryIdentitasSekolah, queryKontak, querySiteName } from './utils/queries'
import { resolveThemeCssVars } from './utils/themeHelpers'

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  display: 'swap',
})

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#005A9C',
}

export async function generateMetadata(): Promise<Metadata> {
  const [siteName, identitas] = await Promise.all([querySiteName(), queryIdentitasSekolah()])
  const baseUrl = (env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
  const description = `Portal resmi ${siteName}. Informasi profil sekolah, ${identitas.kurikulum || 'kurikulum'}, prestasi, berita, dan PPDB online.`

  return {
    metadataBase: new URL(baseUrl),
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description,
    openGraph: {
      type: 'website',
      locale: 'id_ID',
      url: baseUrl,
      siteName,
      title: siteName,
      description,
    },
    twitter: {
      card: 'summary_large_image',
      title: siteName,
      description,
    },
    alternates: {
      canonical: '/',
    },
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [siteName, kontak, identitas] = await Promise.all([
    querySiteName(),
    queryKontak(),
    queryIdentitasSekolah(),
  ])

  const themeVars = resolveThemeCssVars(identitas) as React.CSSProperties

  return (
    <html lang="id" className="h-full" style={themeVars}>
      <body
        className={`${plusJakarta.className} bg-background text-text min-h-[100dvh] flex flex-col`}
      >
        <SchoolJsonLd siteName={siteName} kontak={kontak} identitas={identitas} />
        <ErrorBoundary>
          <AppShell
            header={
              <>
                <ScrollProgressBar />
                <Navbar initialSiteName={siteName} logoUrl={identitas.logoUrl} />
              </>
            }
            footer={
              <>
                <Footer
                  initialSiteName={siteName}
                  initialKontak={kontak}
                  initialSocials={{
                    instagram: identitas.instagram,
                    facebook: identitas.facebook,
                    youtube: identitas.youtube,
                  }}
                  initialIdentitas={{
                    logoUrl: identitas.logoUrl,
                    npsn: identitas.npsn,
                    akreditasi: identitas.akreditasi,
                    kurikulum: identitas.kurikulum,
                  }}
                />
                <WhatsAppButton phone={identitas.whatsapp} siteName={siteName} />
              </>
            }
          >
            {children}
          </AppShell>
        </ErrorBoundary>
      </body>
    </html>
  )
}
