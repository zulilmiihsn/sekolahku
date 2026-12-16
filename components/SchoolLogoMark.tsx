interface SchoolLogoMarkProps {
  className?: string
  logoUrl?: string
  alt?: string
}

function resolveSafeLogoUrl(raw?: string): string | null {
  const t = (raw || '').trim()
  if (t.startsWith('/') || t.startsWith('https://') || t.startsWith('http://')) {
    return t
  }
  return null
}

/**
 * Displays the admin-uploaded school emblem when configured, or falls back automatically
 * to the clean institutional shield-and-book SVG crest (no rectangular box wrapper).
 */
export default function SchoolLogoMark({
  className = 'w-8 h-8',
  logoUrl,
  alt = 'Logo sekolah',
}: SchoolLogoMarkProps) {
  const safeLogo = resolveSafeLogoUrl(logoUrl)

  if (safeLogo) {
    return (
      /* biome-ignore lint/performance/noImgElement: supports arbitrary school logo URLs and immediate print/PDF rendering */
      <img src={safeLogo} alt={alt} className={`${className} object-contain`} />
    )
  }

  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M18 3L5.5 7.5V16.8C5.5 24.5 10.8 30.8 18 33C25.2 30.8 30.5 24.5 30.5 16.8V7.5L18 3Z"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M11.5 14.5C13.6 13.5 16 13.8 18 15.2C20 13.8 22.4 13.5 24.5 14.5V22.8C22.4 21.8 20 22.1 18 23.5C16 22.1 13.6 21.8 11.5 22.8V14.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M18 15.2V23.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  )
}
