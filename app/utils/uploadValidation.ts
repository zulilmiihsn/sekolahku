export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024
export const MAX_VIDEO_UPLOAD_BYTES = 15 * 1024 * 1024

export const ALLOWED_UPLOAD_BUCKETS = new Set([
  'galeri',
  'ekstrakurikuler',
  'berita',
  'guru',
  'fasilitas',
  'prestasi',
  'identitas',
])

export interface DetectedImageType {
  mime: 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif'
  ext: 'jpg' | 'png' | 'webp' | 'gif'
}

export interface DetectedVideoType {
  mime: 'video/mp4' | 'video/webm'
  ext: 'mp4' | 'webm'
}

export type DetectedMediaType =
  (DetectedImageType & { kind: 'image' }) | (DetectedVideoType & { kind: 'video' })

/**
 * Inspects leading file magic bytes instead of trusting client-reported MIME headers.
 * Prevents spoofed SVG, HTML, or executable uploads disguised as images.
 */
export function detectImageSignature(bytes: Uint8Array): DetectedImageType | null {
  if (bytes.length < 12) return null

  // JPEG: FF D8 FF
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return { mime: 'image/jpeg', ext: 'jpg' }
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return { mime: 'image/png', ext: 'png' }
  }

  // GIF: GIF87a or GIF89a
  if (
    bytes[0] === 0x47 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x38 &&
    (bytes[4] === 0x37 || bytes[4] === 0x39) &&
    bytes[5] === 0x61
  ) {
    return { mime: 'image/gif', ext: 'gif' }
  }

  // WebP: RIFF....WEBP
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return { mime: 'image/webp', ext: 'webp' }
  }

  return null
}

const ALLOWED_MP4_BRANDS = new Set([
  'isom',
  'iso2',
  'iso3',
  'iso4',
  'iso5',
  'iso6',
  'mp41',
  'mp42',
  'avc1',
  'M4V ',
  'M4A ',
  'MSNV',
  'f4v ',
  'qt  ',
])

/** Validates MP4 (ISO Base Media `ftyp` + MP4 major brand) or WebM (EBML `1A 45 DF A3`) magic bytes. */
export function detectVideoSignature(bytes: Uint8Array): DetectedVideoType | null {
  if (bytes.length < 12) return null

  // MP4: boxSize >= 16, bytes[4..7] === 'ftyp', bytes[8..11] in standard MP4/video brands (excludes HEIC/AVIF)
  const boxSize = ((bytes[0] << 24) >>> 0) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]
  if (
    boxSize >= 16 &&
    bytes[4] === 0x66 &&
    bytes[5] === 0x74 &&
    bytes[6] === 0x79 &&
    bytes[7] === 0x70
  ) {
    const brand = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11])
    if (ALLOWED_MP4_BRANDS.has(brand)) {
      return { mime: 'video/mp4', ext: 'mp4' }
    }
  }

  // WebM / Matroska EBML header: 1A 45 DF A3
  if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3) {
    return { mime: 'video/webm', ext: 'webm' }
  }

  return null
}

export function detectMediaSignature(
  bytes: Uint8Array,
  allowVideo = false
): DetectedMediaType | null {
  const image = detectImageSignature(bytes)
  if (image) return { ...image, kind: 'image' }
  if (allowVideo) {
    const video = detectVideoSignature(bytes)
    if (video) return { ...video, kind: 'video' }
  }
  return null
}

export function isVideoMediaUrl(url?: string | null): boolean {
  if (!url) return false
  const clean = url.trim().split(/[?#]/)[0]?.toLowerCase() || ''
  return clean.endsWith('.mp4') || clean.endsWith('.webm')
}

export function normalizeUploadBucket(rawBucket: unknown): string {
  if (typeof rawBucket !== 'string') return 'galeri'
  const clean = rawBucket.trim().toLowerCase()
  return ALLOWED_UPLOAD_BUCKETS.has(clean) ? clean : 'galeri'
}
