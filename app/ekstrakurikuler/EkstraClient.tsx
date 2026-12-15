'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import AnimasiSection from '../../components/AnimasiSection'

interface EkstraItem {
  id: number
  nama: string
  deskripsi: string
  foto: string
  pembina: string
  jadwal: string
  kuota: number
  aktif: boolean
  kategori?: string
}

interface EkstraClientProps {
  ekstrakurikuler: EkstraItem[]
}

const CATEGORIES = ['semua', 'olahraga', 'seni', 'akademik', 'teknologi', 'lainnya']

export default function EkstraClient({ ekstrakurikuler }: EkstraClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('semua')

  const filteredEkstrakurikuler =
    selectedCategory === 'semua'
      ? ekstrakurikuler.filter((item) => item.aktif)
      : ekstrakurikuler.filter((item) => item.aktif && item.kategori === selectedCategory)

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap justify-center gap-2">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === category
                ? 'bg-primary text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEkstrakurikuler.map((item, index) => (
          <AnimasiSection key={item.id} delay={index * 0.05}>
            <div className="bg-white/80 rounded-2xl shadow-lg overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
              {item.foto && (
                <div className="aspect-video relative">
                  <Image
                    src={item.foto}
                    alt={item.nama}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <div className="absolute top-2 right-2">
                    <span className="bg-green-500 text-white px-2 py-1 rounded-full text-xs">
                      Aktif
                    </span>
                  </div>
                </div>
              )}
              <div className="p-6">
                <h2 className="text-xl font-bold text-primary mb-2">{item.nama}</h2>
                <p className="text-gray-600 mb-4 line-clamp-3">{item.deskripsi}</p>

                <div className="space-y-2 text-sm text-gray-500">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Pembina:</span>
                    <span>{item.pembina || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Jadwal:</span>
                    <span>{item.jadwal || '-'}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Kuota:</span>
                    <span>{item.kuota} siswa</span>
                  </div>
                </div>

                <Link
                  href="/pendaftaran"
                  className="block text-center w-full mt-4 px-4 py-2 bg-primary text-white rounded-lg hover:bg-accent active:scale-[0.98] transition-all"
                >
                  Daftar Sekarang
                </Link>
              </div>
            </div>
          </AnimasiSection>
        ))}
      </div>

      {filteredEkstrakurikuler.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Belum ada ekstrakurikuler yang tersedia.</p>
        </div>
      )}
    </div>
  )
}
