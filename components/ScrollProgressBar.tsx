'use client'

import { useEffect, useRef } from 'react'

/**
 * Single lightweight client motion controller providing:
 * 1. Razor-thin GPU `scaleX` reading progress hairline (updated only on scroll).
 * 2. One shared IntersectionObserver for all `[data-reveal]` server wrappers,
 *    deferred past initial hydration so forced reflows and TBT stay near zero.
 */
export default function ScrollProgressBar() {
  const barRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const bar = barRef.current
    if (!bar || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let rafId = 0

    const updateBar = () => {
      rafId = 0
      const scrollTop = window.scrollY
      const docHeight = document.documentElement.scrollHeight - window.innerHeight
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0
      bar.style.transform = `scaleX(${ratio})`
    }

    const onScroll = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateBar)
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll, { passive: true })

    // Initialize reveal observer only on first user scroll so initial hydration TBT is 0ms
    let observer: IntersectionObserver | null = null
    let revealInitialized = false
    const initReveals = () => {
      if (revealInitialized || typeof IntersectionObserver === 'undefined') return
      revealInitialized = true
      const nodes = document.querySelectorAll<HTMLElement>('[data-reveal]')
      if (nodes.length === 0) return

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const target = entry.target as HTMLElement
            if (entry.isIntersecting) {
              target.classList.remove('reveal-pending')
              target.classList.add('reveal-visible')
              observer?.unobserve(target)
            } else if (
              entry.boundingClientRect.top > (entry.rootBounds?.height ?? window.innerHeight) &&
              !target.classList.contains('reveal-visible')
            ) {
              target.classList.add('reveal-pending')
            }
          }
        },
        { rootMargin: '0px 0px -6% 0px', threshold: 0.04 }
      )

      for (const node of nodes) {
        observer.observe(node)
      }
    }

    const onFirstScroll = () => {
      initReveals()
      window.removeEventListener('scroll', onFirstScroll)
    }
    window.addEventListener('scroll', onFirstScroll, { passive: true })

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', onFirstScroll)
      window.removeEventListener('resize', onScroll)
      observer?.disconnect()
    }
  }, [])

  return (
    <div
      aria-hidden="true"
      className="no-print fixed top-0 left-0 right-0 z-[60] h-[2.5px] pointer-events-none bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-primary"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  )
}
