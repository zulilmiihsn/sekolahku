import type React from 'react'

export default function AnimasiHalaman({ children }: { children: React.ReactNode }) {
  return <div className="animate-page-enter">{children}</div>
}
