import { Lock, Mail, ShieldCheck } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import AnimasiHalaman from '../../components/AnimasiHalaman'
import { queryKontak, querySiteName } from '../utils/queries'

export const revalidate = 3600

export const metadata: Metadata = {
  title: 'Kebijakan Privasi & Perlindungan Data PPDB',
  description:
    'Kebijakan perlindungan data pribadi peserta didik dan orang tua dalam layanan portal resmi dan PPDB online sekolah.',
}

export default async function PrivasiPage() {
  const [siteName, kontak] = await Promise.all([querySiteName(), queryKontak()])

  const sections = [
    {
      title: '1. Data Pribadi yang Dikumpulkan',
      body: `Dalam proses Penerimaan Peserta Didik Baru (PPDB) online di ${siteName}, kami mengumpulkan data identitas calon peserta didik (nama lengkap, tanggal lahir, alamat, asal sekolah, email, nomor telepon) serta data orang tua/wali (nama, nomor telepon, pekerjaan, alamat).`,
    },
    {
      title: '2. Tujuan Penggunaan Data',
      body: 'Seluruh data yang dikirimkan hanya digunakan untuk keperluan administrasi seleksi PPDB, verifikasi berkas, komunikasi panitia dengan calon siswa atau orang tua/wali, serta pelaporan pendidikan resmi sesuai peraturan perundang-undangan.',
    },
    {
      title: '3. Keamanan & Pembatasan Akses',
      body: 'Akses terhadap data pendaftar dibatasi hanya untuk administrator dan panitia PPDB yang berwenang dengan autentikasi terlindungi. Halaman cek status publik hanya menampilkan status penerimaan dengan verifikasi kombinasi nomor registrasi dan email terdaftar tanpa memaparkan data sensitif lainnya.',
    },
    {
      title: '4. Penyimpanan & Penghapusan Data',
      body: 'Data calon peserta didik yang diterima disimpan sebagai arsip akademik sekolah. Data calon peserta didik yang tidak melanjutkan proses pendaftaran dapat dimohonkan penghapusannya setelah periode seleksi PPDB tahun berjalan berakhir.',
    },
    {
      title: '5. Hak Pemilik Data (UU Perlindungan Data Pribadi)',
      body: 'Orang tua/wali dan calon peserta didik berhak meminta klarifikasi, pembaruan, koreksi, maupun penghapusan data pribadi yang tercatat di sistem sekolah dengan menghubungi kontak resmi panitia.',
    },
  ]

  return (
    <AnimasiHalaman>
      <div className="pt-16 min-h-[100dvh] bg-gradient-to-br from-background via-background to-primary/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary mb-3">
              <ShieldCheck className="w-4 h-4 text-accent" />
              Perlindungan Data Pribadi
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
              Kebijakan Privasi &amp; Data PPDB
            </h1>
            <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
              {siteName} berkomitmen menjaga kerahasiaan dan keamanan data pribadi calon peserta
              didik serta orang tua/wali selaras dengan ketentuan Undang-Undang Perlindungan Data
              Pribadi (UU PDP).
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-10 space-y-8">
            {sections.map((section) => (
              <section key={section.title} className="space-y-2">
                <h2 className="text-lg sm:text-xl font-bold text-primary">{section.title}</h2>
                <p className="text-slate-600 leading-relaxed text-sm sm:text-base">
                  {section.body}
                </p>
              </section>
            ))}

            <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3 text-sm text-slate-600">
                <Lock className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-slate-900">
                    Kontak Permintaan Data &amp; Privasi
                  </p>
                  <p className="inline-flex items-center gap-1.5 mt-0.5">
                    <Mail className="w-3.5 h-3.5 text-slate-400" />
                    {kontak.email}
                  </p>
                </div>
              </div>
              <Link
                href="/pendaftaran"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-primary text-white text-sm font-semibold hover:bg-accent active:scale-[0.98] transition"
              >
                Kembali ke Formulir PPDB
              </Link>
            </div>
          </div>
        </div>
      </div>
    </AnimasiHalaman>
  )
}
