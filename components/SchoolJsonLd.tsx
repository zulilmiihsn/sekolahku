import type { IdentitasSekolah } from '../app/utils/defaults'
import { env } from '../app/utils/env'
import type { KontakInfo } from '../app/utils/queries'

interface SchoolJsonLdProps {
  siteName: string
  kontak: KontakInfo
  identitas: IdentitasSekolah
}

export default function SchoolJsonLd({ siteName, kontak, identitas }: SchoolJsonLdProps) {
  const baseUrl = (env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000').replace(/\/+$/, '')
  const lat = Number.parseFloat(kontak.lat)
  const lng = Number.parseFloat(kontak.lng)

  const payload: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'School',
    name: siteName,
    url: baseUrl,
    description: `Website resmi ${siteName}. ${identitas.kurikulum ? `Menerapkan ${identitas.kurikulum}.` : ''}`,
    email: kontak.email || undefined,
    telephone: kontak.telepon || undefined,
    address: kontak.alamat
      ? {
          '@type': 'PostalAddress',
          streetAddress: kontak.alamat,
          addressCountry: 'ID',
        }
      : undefined,
  }

  if (identitas.npsn) {
    payload.identifier = {
      '@type': 'PropertyValue',
      name: 'NPSN',
      value: identitas.npsn,
    }
  }

  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    payload.geo = {
      '@type': 'GeoCoordinates',
      latitude: lat,
      longitude: lng,
    }
  }

  const safeJson = JSON.stringify(payload).replace(/</g, '\\u003c')

  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD serialized server-side with '<' escaped to \u003c
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  )
}
