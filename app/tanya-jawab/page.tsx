import type { Metadata } from 'next'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryFaq } from '../utils/queries'

export const revalidate = 300

export const metadata: Metadata = {
  title: 'Tanya Jawab (FAQ)',
  description:
    'Jawaban atas pertanyaan umum seputar profil sekolah, kurikulum, dan pendaftaran PPDB.',
}

export default async function FAQPage() {
  const faq = await queryFaq()

  return (
    <AnimasiHalaman>
      <div className="max-w-2xl mx-auto py-16 sm:py-24 px-4 min-h-[100dvh] flex flex-col justify-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-primary mb-8 text-center">
          Tanya Jawab (FAQ)
        </h1>
        {faq.length === 0 ? (
          <p className="text-center text-gray-500">Belum ada pertanyaan yang tersedia.</p>
        ) : (
          <div className="space-y-4">
            {faq.map((item: { id: number; q: string; a: string }, i: number) => (
              <div
                key={item.id ?? i}
                className="bg-white rounded-xl shadow-sm border border-gray-100 p-5"
              >
                <h2 className="font-semibold text-primary mb-1.5">{item.q}</h2>
                <p className="text-text/80 text-sm sm:text-base leading-relaxed">{item.a}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </AnimasiHalaman>
  )
}
