"use client"

import { useEffect, useState } from 'react'
import AnimasiHalaman from '../../components/animasiHalaman'
import { LoadingSpinner } from '../../components/LoadingSpinner'

interface FaqItem {
  id: number
  q: string
  a: string
}

export default function FAQ() {
  const [faq, setFaq] = useState<FaqItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/faq')
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFaq(data)
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  return (
    <AnimasiHalaman>
      <main className="max-w-2xl mx-auto py-24 px-4 min-h-screen flex flex-col justify-center">
        <h1 className="text-4xl font-extrabold text-primary mb-8 text-center">FAQ</h1>
        {loading ? (
          <LoadingSpinner message="Memuat FAQ..." />
        ) : (
          <div className="space-y-6">
            {faq.map((item, i) => (
              <div key={item.id ?? i} className="bg-background rounded-xl shadow p-5">
                <div className="font-semibold text-primary mb-1">Q: {item.q}</div>
                <div className="text-text/80">A: {item.a}</div>
              </div>
            ))}
          </div>
        )}
      </main>
    </AnimasiHalaman>
  )
}
