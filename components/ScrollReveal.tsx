'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

type RevealVariant = 'up' | 'scale' | 'fade'

interface ScrollRevealProps {
  children: ReactNode
  className?: string
  delayMs?: number
  variant?: RevealVariant
}

/**
 * Progressive-enhancement scroll reveal.
 * Renders visibly on SSR and when `prefers-reduced-motion` is enabled, then
 * smoothly animates elements below the fold as they enter the viewport using
 * GPU-composited `transform` and `opacity` only.
 */
export default function ScrollReveal({
  children,
  className = '',
  delayMs = 0,
  variant = 'up',
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'hidden' | 'visible'>('idle')

  useEffect(() => {
    const el = ref.current
    if (!el) return

    if (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    ) {
      setState('visible')
      return
    }

    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.94) {
      setState('visible')
      return
    }

    setState('hidden')

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setState('visible')
          observer.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const hiddenClass =
    variant === 'scale'
      ? 'opacity-0 scale-[0.97] translate-y-4'
      : variant === 'fade'
        ? 'opacity-0'
        : 'opacity-0 translate-y-6'

  const stateClass =
    state === 'hidden'
      ? hiddenClass
      : state === 'visible'
        ? 'opacity-100 scale-100 translate-y-0'
        : ''

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform ${stateClass} ${className}`}
    >
      {children}
    </div>
  )
}
