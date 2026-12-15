import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[100dvh] flex flex-col items-center justify-center bg-background text-center px-4">
      <h1 className="text-6xl font-extrabold text-primary mb-4">404</h1>
      <p className="text-xl text-text/80 mb-6">Halaman tidak ditemukan.</p>
      <Link
        href="/"
        className="px-6 py-3 rounded-full bg-primary text-white font-semibold shadow-lg hover:bg-accent active:scale-[0.98] transition-all duration-200"
      >
        Kembali ke Beranda
      </Link>
    </div>
  )
}
