import BeritaSection from '../components/BeritaSection'
import GaleriSection, { type GaleriSectionItem } from '../components/GaleriSection'
import HomeKontakSection from '../components/HomeKontakSection'
import LazyPetaSekolah from '../components/LazyPetaSekolah'
import Hero from '../components/Sampul'
import { logError } from './utils/logger'
import { querySiteName } from './utils/queries'

export const revalidate = 60

interface SectionProps {
  id: string
  title: string
  children: React.ReactNode
}

function Section({ id, title, children }: SectionProps) {
  return (
    <section
      id={id}
      className="min-h-[60dvh] flex flex-col justify-center max-w-6xl mx-auto py-12 sm:py-16 md:py-20 px-4 sm:px-6 lg:px-8"
    >
      <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary mb-6 sm:mb-8 text-center">
        {title}
      </h2>
      <div className="bg-white/75 rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 md:p-8 backdrop-blur-md border border-white/40 flex-1 flex flex-col justify-center">
        {children}
      </div>
    </section>
  )
}

interface HomeProgramItem {
  id: number
  nama: string
  deskripsi: string
  durasi?: string
}

async function getServerData() {
  const fallbackData = {
    profil: { deskripsi: 'Belum ada deskripsi sekolah yang tersedia.' },
    program: [] as HomeProgramItem[],
    berita: [] as Array<{
      id: number
      judul: string
      deskripsi: string
      konten?: string
      gambar?: string
      tanggal: string
    }>,
    galeri: [] as GaleriSectionItem[],
    kontak: { alamat: '', email: '', telepon: '', lat: '', lng: '' },
  }

  try {
    const { supabase } = await import('./utils/supabaseClient')

    const [profilRes, beritaRes, programRes, galeriRes, kontakRes] = await Promise.allSettled([
      supabase.from('Setting').select('value').eq('key', 'deskripsi').maybeSingle(),
      supabase
        .from('Berita')
        .select('id, judul, deskripsi, konten, gambar, tanggal')
        .eq('status', 'published')
        .order('created_at', { ascending: false })
        .limit(3),
      supabase
        .from('Program')
        .select('id, nama, deskripsi, durasi')
        .eq('aktif', true)
        .order('created_at', { ascending: false })
        .limit(4),
      supabase
        .from('Galeri')
        .select('id, judul, deskripsi, foto, kategori, tanggal')
        .eq('status', 'published')
        .order('tanggal', { ascending: false })
        .limit(6),
      supabase
        .from('Setting')
        .select('key, value')
        .in('key', ['alamat', 'email_kontak', 'telepon', 'lat_sekolah', 'lng_sekolah']),
    ])

    const profilData =
      profilRes.status === 'fulfilled' && profilRes.value.data
        ? { deskripsi: profilRes.value.data.value || fallbackData.profil.deskripsi }
        : fallbackData.profil

    const beritaData =
      beritaRes.status === 'fulfilled' && beritaRes.value.data
        ? beritaRes.value.data
        : fallbackData.berita

    const programData =
      programRes.status === 'fulfilled' && programRes.value.data
        ? (programRes.value.data as HomeProgramItem[])
        : fallbackData.program

    const galeriData: GaleriSectionItem[] =
      galeriRes.status === 'fulfilled' && galeriRes.value.data
        ? galeriRes.value.data.map((r) => ({
            id: r.id,
            judul: r.judul,
            deskripsi: r.deskripsi || '',
            foto: Array.isArray(r.foto) ? r.foto : r.foto ? [r.foto] : [],
            kategori: r.kategori,
            tanggal: r.tanggal,
          }))
        : fallbackData.galeri

    let kontakData = fallbackData.kontak
    if (kontakRes.status === 'fulfilled' && kontakRes.value.data) {
      const settings = kontakRes.value.data
      const pick = (k: string) => settings.find((s) => s.key === k)?.value || ''
      kontakData = {
        alamat: pick('alamat'),
        email: pick('email_kontak'),
        telepon: pick('telepon'),
        lat: pick('lat_sekolah'),
        lng: pick('lng_sekolah'),
      }
    }

    return {
      profil: profilData,
      program: programData,
      berita: beritaData,
      galeri: galeriData,
      kontak: kontakData,
    }
  } catch (error) {
    logError(
      'Server data fetch error',
      error instanceof Error ? error.message : String(error),
      'HOME'
    )
    return fallbackData
  }
}

export default async function Home() {
  const [serverData, siteName] = await Promise.all([getServerData(), querySiteName()])
  const { profil, program: programs, berita, galeri, kontak } = serverData

  return (
    <div className="pt-16">
      <Hero initialSiteName={siteName} />
      <div className="bg-gradient-to-br from-background via-background to-primary/5">
        <Section id="profil" title="Profil Sekolah">
          {profil.deskripsi && profil.deskripsi !== 'Belum ada deskripsi sekolah yang tersedia.' ? (
            <p className="text-lg text-text/80 text-center max-w-3xl mx-auto leading-relaxed">
              {profil.deskripsi}
            </p>
          ) : (
            <p className="text-center py-8 text-gray-500">
              Belum ada deskripsi sekolah yang tersedia.
            </p>
          )}
        </Section>

        <Section id="program" title="Program Unggulan">
          {programs.length > 0 ? (
            <div className="grid md:grid-cols-2 gap-6">
              {programs.map((program) => (
                <div
                  key={program.id}
                  className="p-6 rounded-xl bg-background shadow transition hover:scale-[1.02]"
                >
                  <h3 className="font-bold text-lg text-primary mb-2 text-center">
                    {program.nama}
                  </h3>
                  <p className="text-text/70 text-sm leading-relaxed text-center">
                    {program.deskripsi}
                  </p>
                  {program.durasi && (
                    <div className="mt-3 text-xs text-text/50 text-center">
                      Durasi: {program.durasi}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-center py-8 text-gray-500">
              Belum ada program unggulan yang tersedia.
            </p>
          )}
        </Section>

        <Section id="galeri" title="Galeri">
          <GaleriSection initialGaleri={galeri} />
        </Section>

        <Section id="berita" title="Berita & Artikel">
          <BeritaSection initialBerita={berita} />
        </Section>

        <Section id="kontak" title="Kontak">
          <HomeKontakSection kontak={kontak} />
        </Section>

        <Section id="lokasi" title="Lokasi Sekolah">
          {kontak.lat && kontak.lng ? (
            <div className="flex flex-col items-center">
              <LazyPetaSekolah
                lat={Number.parseFloat(kontak.lat)}
                lng={Number.parseFloat(kontak.lng)}
                alamat={kontak.alamat}
              />
              <div className="mt-4 text-center text-text/70 text-sm">{kontak.alamat}</div>
            </div>
          ) : (
            <p className="text-center py-8 text-gray-500">
              Informasi lokasi sekolah belum tersedia.
            </p>
          )}
        </Section>
      </div>
    </div>
  )
}
