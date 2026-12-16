import type React from 'react'

interface AnimasiSectionProps {
  children: React.ReactNode
  delay?: number
  className?: string
}

/**
 * Pure SSR-safe section wrapper using CSS page-enter animation so above-the-fold
 * server-rendered content is never hidden (`opacity-0`) waiting for client hydration.
 */
export default function AnimasiSection({
  children,
  delay = 0,
  className = '',
}: AnimasiSectionProps) {
  return (
    <div
      style={delay ? { animationDelay: `${Math.round(delay * 1000)}ms` } : undefined}
      className={`animate-page-enter ${className}`}
    >
      {children}
    </div>
  )
}
