import './globals.css'
import type { Metadata, Viewport } from 'next'
import { Plus_Jakarta_Sans } from 'next/font/google'
import { ErrorBoundary } from '../components/ErrorBoundary'
import AppShell from '../components/AppShell'
import { queryKontak, querySiteName } from './utils/queries'

const plusJakarta = Plus_Jakarta_Sans({ subsets: ['latin'], display: 'swap' })

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#005A9C',
}

export async function generateMetadata(): Promise<Metadata> {
  const siteName = await querySiteName()
  return {
    title: {
      default: siteName,
      template: `%s | ${siteName}`,
    },
    description: `Website profil ${siteName} yang modern dan informatif`,
  }
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const [siteName, kontak] = await Promise.all([querySiteName(), queryKontak()])

  return (
    <html lang="id" className="h-full">
      <body
        className={`${plusJakarta.className} bg-background text-text min-h-[100dvh] flex flex-col`}
      >
        <ErrorBoundary>
          <AppShell siteName={siteName} kontak={kontak}>
            {children}
          </AppShell>
        </ErrorBoundary>
      </body>
    </html>
  )
}
