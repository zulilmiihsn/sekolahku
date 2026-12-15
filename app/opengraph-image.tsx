import { ImageResponse } from 'next/og'
import { queryIdentitasSekolah, querySiteName } from './utils/queries'

export const alt = 'Portal Resmi Profil Sekolah'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function OpenGraphImage() {
  const [siteName, identitas] = await Promise.all([querySiteName(), queryIdentitasSekolah()])

  const chips = [
    identitas.akreditasi ? `Akreditasi ${identitas.akreditasi}` : null,
    identitas.kurikulum || null,
    identitas.npsn ? `NPSN ${identitas.npsn}` : null,
  ].filter((v): v is string => Boolean(v))

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#0F172A',
        color: '#F8FAFC',
        padding: '64px 72px',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            fontSize: '22px',
            fontWeight: 700,
            color: '#00C49A',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
          }}
        >
          <span>Portal Resmi Sekolah</span>
        </div>
        <div
          style={{
            display: 'flex',
            width: '56px',
            height: '8px',
            borderRadius: '999px',
            backgroundColor: '#00C49A',
          }}
        />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '960px' }}>
        <div
          style={{
            fontSize: '68px',
            fontWeight: 800,
            lineHeight: 1.08,
            color: '#FFFFFF',
            letterSpacing: '-0.02em',
          }}
        >
          {siteName}
        </div>
        <div
          style={{
            fontSize: '28px',
            lineHeight: 1.4,
            color: '#CBD5E1',
          }}
        >
          Profil resmi, informasi akademik, prestasi, berita terbaru, dan layanan PPDB online.
        </div>
      </div>

      <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
        {chips.map((chip) => (
          <div
            key={chip}
            style={{
              display: 'flex',
              padding: '12px 22px',
              borderRadius: '12px',
              backgroundColor: 'rgba(0, 90, 156, 0.45)',
              border: '1px solid rgba(255, 255, 255, 0.16)',
              fontSize: '20px',
              fontWeight: 600,
              color: '#F1F5F9',
            }}
          >
            {chip}
          </div>
        ))}
      </div>
    </div>,
    {
      ...size,
    }
  )
}
