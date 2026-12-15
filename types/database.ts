/**
 * Minimal hand-maintained Supabase `Database` typing for the anon
 * (read) client, derived from the `.select(...)` column lists in
 * `app/utils/queries/*` and `app/utils/settingsStore.ts`. It catches
 * table/column typos at compile time on the public read path.
 *
 * This is NOT a substitute for generated types: regenerate with
 * `supabase gen types typescript --project-id <ref>` once project
 * access is available and replace this file. Writes go through the
 * untyped service-role client behind Zod validation in API routes.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Table<Row> = {
  Row: Row
  Insert: Partial<Row>
  Update: Partial<Row>
  Relationships: []
}

export type BeritaRow = {
  id: number
  judul: string
  deskripsi: string
  konten: string | null
  gambar: string | null
  tanggal: string
  slug: string | null
  status: string | null
  featured: boolean | null
  views: number | null
  created_at: string | null
  updated_at: string | null
}

export type EkstrakurikulerRow = {
  id: number
  nama: string
  deskripsi: string
  foto: string | string[] | null
  kategori: string | null
  jadwal: string | null
  pembina: string | null
  status: string | null
  created_at: string | null
  updated_at: string | null
}

export type FasilitasRow = {
  id: number
  nama: string
  deskripsi: string
  kategori: string | null
  kapasitas: number | null
  status: string | null
  foto: string | string[] | null
  created_at: string | null
  updated_at: string | null
}

export type GaleriRow = {
  id: number
  judul: string
  deskripsi: string
  foto: string[]
  kategori: string | null
  tanggal: string
  tags: string[] | null
  status: string | null
  created_at: string | null
  updated_at: string | null
}

export type GuruRow = {
  id: number
  nama: string
  jabatan: string
  foto: string | null
  kategori: string | null
  created_at: string | null
  updated_at: string | null
}

export type PrestasiRow = {
  id: number
  judul: string
  deskripsi: string | null
  kategori: string | null
  tingkat: string | null
  tahun: number | null
  pencapaian: string | null
  foto: string | string[] | null
  created_at: string | null
  updated_at: string | null
}

export type ProgramRow = {
  id: number
  nama: string
  deskripsi: string
  kategori: string
  durasi: string | null
  target: string | null
  manfaat: string[]
  persyaratan: string[]
  biaya: number | null
  aktif: boolean | null
  created_at: string | null
  updated_at: string | null
}

export type ProfilSekolahRow = {
  id: number
  section: string
  konten: Json
  created_at: string | null
  updated_at: string | null
}

export type SettingRow = {
  id: number
  key: string
  value: string | null
  description: string | null
  created_at: string | null
  updated_at: string | null
}

export type Database = {
  public: {
    Tables: {
      Berita: Table<BeritaRow>
      Ekstrakurikuler: Table<EkstrakurikulerRow>
      Fasilitas: Table<FasilitasRow>
      Galeri: Table<GaleriRow>
      Guru: Table<GuruRow>
      Prestasi: Table<PrestasiRow>
      Program: Table<ProgramRow>
      ProfilSekolah: Table<ProfilSekolahRow>
      Setting: Table<SettingRow>
    }
    Views: { [_ in never]: never }
    Functions: { [_ in never]: never }
    Enums: { [_ in never]: never }
    CompositeTypes: { [_ in never]: never }
  }
}
