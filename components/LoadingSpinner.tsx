import type { LoadingSpinnerProps } from '@/types'

export function LoadingSpinner({ size = 'md', className = '', message }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  }

  return (
    <div className={`flex flex-col justify-center items-center gap-3 py-8 ${className}`}>
      <div
        className={`animate-spin rounded-full border-b-2 border-primary ${sizeClasses[size]}`}
        role="status"
        aria-label={message || 'Loading'}
      >
        <span className="sr-only">{message || 'Loading...'}</span>
      </div>
      {message && <p className="text-sm text-gray-500">{message}</p>}
    </div>
  )
}

// Skeleton loader for content
export function SkeletonLoader({
  lines = 3,
  className = '',
}: {
  lines?: number
  className?: string
}) {
  const rowIds = Array.from({ length: lines }, (_, idx) => `skeleton-row-${idx + 1}`)

  return (
    <div className={`animate-pulse ${className}`}>
      {rowIds.map((rowId, i) => (
        <div
          key={rowId}
          className={`h-4 bg-gray-200 rounded mb-2 ${i === lines - 1 ? 'w-3/4' : 'w-full'}`}
        />
      ))}
    </div>
  )
}

// Card skeleton for gallery/news items
export function CardSkeleton() {
  return (
    <div className="bg-white/80 rounded-2xl shadow-lg overflow-hidden animate-pulse">
      <div className="aspect-video bg-gray-200" />
      <div className="p-4">
        <div className="h-4 bg-gray-200 rounded mb-2" />
        <div className="h-3 bg-gray-200 rounded w-3/4" />
      </div>
    </div>
  )
}
