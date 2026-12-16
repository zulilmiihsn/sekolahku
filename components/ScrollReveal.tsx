import type { CSSProperties, ReactNode } from 'react'

type RevealVariant = 'up' | 'scale' | 'fade'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delayMs?: number
  variant?: RevealVariant
}

/**
 * Pure Server Component wrapper for progressive scroll choreography.
 * Carries zero per-section client JS or hydration cost; a single shared
 * observer in `ScrollProgressBar` activates `[data-reveal]` elements off-path.
 */
export default function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
}: ScrollRevealProps) {
  const style = delayMs > 0 ? ({ '--reveal-delay': `${delayMs}ms` } as CSSProperties) : undefined

  return (
    <div data-reveal={variant} style={style} className={className || undefined}>
      {children}
    </div>
  )
}
