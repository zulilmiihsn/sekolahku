import SchoolLogoMark from './SchoolLogoMark'

export interface LetterheadIdentity {
  logoUrl?: string
  npsn?: string
  akreditasi?: string
  tahunAkreditasi?: string
  kurikulum?: string
  kepsekNama?: string
  kepsekJabatan?: string
}

export interface LetterheadKontak {
  alamat?: string
  telepon?: string
  email?: string
}

interface SchoolLetterheadProps {
  siteName: string
  identitas?: LetterheadIdentity
  kontak?: LetterheadKontak
  documentTitle?: string
  documentSubtitle?: string
  className?: string
}

export default function SchoolLetterhead({
  siteName,
  identitas,
  kontak,
  documentTitle,
  documentSubtitle,
  className = '',
}: SchoolLetterheadProps) {
  const credentials = [
    identitas?.npsn ? `NPSN: ${identitas.npsn}` : null,
    identitas?.akreditasi
      ? `Akreditasi: ${identitas.akreditasi}${identitas.tahunAkreditasi ? ` (${identitas.tahunAkreditasi})` : ''}`
      : null,
    identitas?.kurikulum ? identitas.kurikulum : null,
  ].filter(Boolean)

  const contactParts = [
    kontak?.telepon ? `Telp. ${kontak.telepon}` : null,
    kontak?.email ? `Email: ${kontak.email}` : null,
  ].filter(Boolean)

  return (
    <header className={className}>
      <div className="flex items-center gap-4 pb-3.5">
        <SchoolLogoMark
          logoUrl={identitas?.logoUrl}
          alt={`Logo ${siteName}`}
          className="w-14 h-14 flex-shrink-0 text-brand-dark"
        />
        <div className="min-w-0 flex-1 text-left">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">
            Dokumen Resmi Sekolah
          </p>
          <h2 className="text-xl font-extrabold uppercase tracking-tight text-brand-dark leading-tight">
            {siteName}
          </h2>
          {credentials.length > 0 && (
            <p className="text-xs font-medium text-slate-700 mt-0.5">{credentials.join('  |  ')}</p>
          )}
          {(kontak?.alamat || contactParts.length > 0) && (
            <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
              {[kontak?.alamat, ...contactParts].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </div>

      {/* Classic institutional double rule */}
      <div className="border-b-[3px] border-brand-dark" aria-hidden="true" />
      <div className="mt-[2px] border-b border-brand-dark" aria-hidden="true" />

      {documentTitle && (
        <div className="text-center pt-4 pb-2">
          <h3 className="text-base font-extrabold uppercase tracking-wide text-brand-dark">
            {documentTitle}
          </h3>
          {documentSubtitle && <p className="text-xs text-slate-600 mt-0.5">{documentSubtitle}</p>}
        </div>
      )}
    </header>
  )
}
