'use client'

import {
  ArrowRight,
  Award,
  Building2,
  ExternalLink,
  GraduationCap,
  LayoutTemplate,
  RotateCcw,
  Sparkles,
  Type,
  Users,
} from 'lucide-react'
import Link from 'next/link'
import {
  DEFAULT_BERANDA_PILAR,
  DEFAULT_IDENTITAS_SEKOLAH,
  type IdentitasSekolah,
  type PilarBerandaItem,
} from '../../utils/defaults'
import { isVideoMediaUrl } from '../../utils/uploadValidation'
import { isSafeUrl } from '../../utils/urlHelpers'
import { AdminButton, AdminCard, AdminFormField, AdminInput, AdminTextarea } from './KomponenForm'

const DEFAULT_HERO_PREVIEW = '/images/hero-kampus.jpg'

const PILAR_META: Record<
  PilarBerandaItem['id'],
  { icon: typeof Users; slotLabel: string; routeHint: string }
> = {
  guru: { icon: Users, slotLabel: 'Kartu 1 (Kiri Atas)', routeHint: '/guru' },
  fasilitas: { icon: Building2, slotLabel: 'Kartu 2 (Kanan Atas)', routeHint: '/fasilitas' },
  prestasi: { icon: Award, slotLabel: 'Kartu 3 (Kiri Bawah)', routeHint: '/prestasi' },
  ekstrakurikuler: {
    icon: Sparkles,
    slotLabel: 'Kartu 4 (Kanan Bawah)',
    routeHint: '/ekstrakurikuler',
  },
}

interface AdminHeroBerandaEditorProps {
  form: IdentitasSekolah
  siteName: string
  onChange: (patch: Partial<IdentitasSekolah>) => void
}

export default function AdminHeroBerandaEditor({
  form,
  siteName,
  onChange,
}: AdminHeroBerandaEditorProps) {
  const currentYear = new Date().getFullYear()
  const previewMedia = isSafeUrl(form.heroMediaUrl) ? form.heroMediaUrl : DEFAULT_HERO_PREVIEW
  const previewIsVideo = isVideoMediaUrl(previewMedia)

  const previewTitle = form.heroJudul.trim() || siteName || 'Sekolah Modern'
  const previewSubtitle = form.heroSubjudul.trim() || DEFAULT_IDENTITAS_SEKOLAH.heroSubjudul
  const previewPrimaryCta =
    form.heroCtaUtamaTeks.trim() || `Daftar PPDB ${currentYear}/${currentYear + 1}`
  const previewSecondaryCta = form.heroCtaSekunderTeks.trim() || 'Tentang Sekolah'

  const pillars =
    form.berandaPilar && form.berandaPilar.length > 0 ? form.berandaPilar : DEFAULT_BERANDA_PILAR

  const updatePillar = (id: PilarBerandaItem['id'], patch: Partial<PilarBerandaItem>) => {
    onChange({
      berandaPilar: pillars.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    })
  }

  return (
    <>
      {/* Card 1: Hero Text & Buttons with Live Visual Preview */}
      <AdminCard
        title="Teks Hero & Tombol Aksi (Bagian Atas Beranda)"
        description="Atur judul, kalimat pengantar, dan tombol utama yang pertama kali dilihat pengunjung saat membuka beranda."
        icon={Type}
      >
        <div className="space-y-5">
          {/* Live Interactive Mini Hero Preview */}
          <div className="rounded-xl border border-slate-200 overflow-hidden bg-slate-900">
            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-900/95 border-b border-white/10 text-[11px] text-slate-300">
              <span className="font-medium">
                Pratinjau Langsung Hero — berubah otomatis saat Anda mengetik
              </span>
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sky-300 hover:text-white font-semibold"
              >
                Lihat Beranda
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <div className="relative min-h-[210px] flex items-end p-5 sm:p-6 overflow-hidden bg-brand-dark">
              {previewIsVideo ? (
                <video
                  src={previewMedia}
                  poster={DEFAULT_HERO_PREVIEW}
                  muted
                  playsInline
                  loop
                  autoPlay
                  className="absolute inset-0 w-full h-full object-cover object-center pointer-events-none"
                />
              ) : (
                /* biome-ignore lint/performance/noImgElement: admin live preview accepts arbitrary configured hero image URLs */
                <img
                  src={previewMedia}
                  alt="Pratinjau latar hero beranda"
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
              )}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-brand-dark/95 via-brand-dark/45 to-brand-dark/15"
              />
              <div className="relative z-10 max-w-xl space-y-2.5">
                <p className="text-xl sm:text-2xl font-extrabold text-white leading-tight">
                  {previewTitle}
                </p>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed line-clamp-3">
                  {previewSubtitle}
                </p>
                <div className="pt-1.5 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white text-brand-dark text-xs font-semibold shadow-sm">
                    <GraduationCap className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
                    {previewPrimaryCta}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-brand-dark/60 text-white border border-white/40 text-xs font-semibold">
                    {previewSecondaryCta}
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Editable Hero Copy Fields */}
          <div className="grid grid-cols-1 gap-4">
            <AdminFormField label="Judul Utama Hero (opsional — kosongkan untuk pakai Nama Sekolah)">
              <AdminInput
                value={form.heroJudul}
                onChange={(v) => onChange({ heroJudul: v })}
                placeholder={`Otomatis: ${siteName || 'Sekolah Modern'}`}
              />
            </AdminFormField>

            <AdminFormField label="Subjudul / Tagline Hero (teks tepat di bawah judul)">
              <AdminTextarea
                value={form.heroSubjudul}
                onChange={(v) => onChange({ heroSubjudul: v })}
                rows={2}
                placeholder={DEFAULT_IDENTITAS_SEKOLAH.heroSubjudul}
              />
            </AdminFormField>
          </div>

          {/* CTA Buttons Group */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <p className="text-xs font-bold text-slate-800">Tombol Utama (Warna Putih)</p>
              <AdminFormField label="Teks Tombol">
                <AdminInput
                  value={form.heroCtaUtamaTeks}
                  onChange={(v) => onChange({ heroCtaUtamaTeks: v })}
                  placeholder={`Otomatis: Daftar PPDB ${currentYear}/${currentYear + 1}`}
                />
              </AdminFormField>
              <AdminFormField label="Tujuan Halaman (diawali / atau https://)">
                <AdminInput
                  value={form.heroCtaUtamaLink}
                  onChange={(v) => onChange({ heroCtaUtamaLink: v })}
                  placeholder="/pendaftaran"
                />
              </AdminFormField>
            </div>

            <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3">
              <p className="text-xs font-bold text-slate-800">Tombol Kedua (Transparan)</p>
              <AdminFormField label="Teks Tombol">
                <AdminInput
                  value={form.heroCtaSekunderTeks}
                  onChange={(v) => onChange({ heroCtaSekunderTeks: v })}
                  placeholder="Tentang Sekolah"
                />
              </AdminFormField>
              <AdminFormField label="Tujuan Halaman (diawali / atau https://)">
                <AdminInput
                  value={form.heroCtaSekunderLink}
                  onChange={(v) => onChange({ heroCtaSekunderLink: v })}
                  placeholder="/tentang"
                />
              </AdminFormField>
            </div>
          </div>

          <div className="flex justify-end">
            <AdminButton
              type="button"
              variant="secondary"
              size="sm"
              icon={RotateCcw}
              onClick={() =>
                onChange({
                  heroJudul: '',
                  heroSubjudul: DEFAULT_IDENTITAS_SEKOLAH.heroSubjudul,
                  heroCtaUtamaTeks: '',
                  heroCtaUtamaLink: '/pendaftaran',
                  heroCtaSekunderTeks: 'Tentang Sekolah',
                  heroCtaSekunderLink: '/tentang',
                })
              }
            >
              Reset Teks Hero ke Default
            </AdminButton>
          </div>
        </div>
      </AdminCard>

      {/* Card 2: Homepage Profile Heading & 4 Directory Pillar Cards */}
      <AdminCard
        title="Teks Bagian Profil & 4 Kartu Pilar Beranda"
        description="Tampil di beranda tepat di bawah Sambutan Kepala Sekolah. Paragraf profil singkat sekolah dapat diubah di menu Statistik & Profil."
        icon={LayoutTemplate}
      >
        <div className="space-y-5">
          <AdminFormField label="Judul Bagian Profil di Beranda">
            <AdminInput
              value={form.berandaProfilJudul}
              onChange={(v) => onChange({ berandaProfilJudul: v })}
              placeholder="Mengenal Sekolah Kami"
            />
          </AdminFormField>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-700">
                4 Kartu Pintasan Utama (Susunan 2×2 di Beranda)
              </p>
              <AdminButton
                type="button"
                variant="secondary"
                size="sm"
                icon={RotateCcw}
                onClick={() =>
                  onChange({
                    berandaProfilJudul: 'Mengenal Sekolah Kami',
                    berandaPilar: DEFAULT_BERANDA_PILAR,
                  })
                }
              >
                Reset Default
              </AdminButton>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {pillars.map((pillar) => {
                const meta = PILAR_META[pillar.id]
                const Icon = meta.icon
                return (
                  <div
                    key={pillar.id}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200/70">
                      <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-800">
                        <Icon className="w-4 h-4 text-primary" aria-hidden="true" />
                        {meta.slotLabel}
                      </span>
                      <span className="font-mono text-[11px] text-slate-500 bg-white px-2 py-0.5 rounded border border-slate-200">
                        Link: {meta.routeHint}
                      </span>
                    </div>
                    <AdminFormField label="Judul Kartu" required>
                      <AdminInput
                        value={pillar.judul}
                        onChange={(v) => updatePillar(pillar.id, { judul: v })}
                        required
                        placeholder={pillar.judul}
                      />
                    </AdminFormField>
                    <AdminFormField label="Deskripsi Singkat" required>
                      <AdminTextarea
                        value={pillar.deskripsi}
                        onChange={(v) => updatePillar(pillar.id, { deskripsi: v })}
                        required
                        rows={2}
                        placeholder="Penjelasan singkat isi halaman ini..."
                      />
                    </AdminFormField>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </AdminCard>
    </>
  )
}
