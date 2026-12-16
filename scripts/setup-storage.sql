-- Supabase Storage setup for Sekolahku CMS uploads.
-- Run once in the Supabase SQL Editor (safe to re-run / idempotent).
-- All uploads go through server-side POST /api/upload using service_role,
-- so anonymous/authenticated users ONLY receive public read (SELECT) access.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('galeri', 'galeri', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('ekstrakurikuler', 'ekstrakurikuler', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('berita', 'berita', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('guru', 'guru', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('fasilitas', 'fasilitas', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('prestasi', 'prestasi', true, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']),
  ('identitas', 'identitas', true, 15728640, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'video/mp4', 'video/webm'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read-only access for school media buckets; writes require service_role via /api/upload.
DROP POLICY IF EXISTS "Public read school media" ON storage.objects;
CREATE POLICY "Public read school media"
  ON storage.objects
  FOR SELECT
  TO public
  USING (
    bucket_id IN (
      'galeri',
      'ekstrakurikuler',
      'berita',
      'guru',
      'fasilitas',
      'prestasi',
      'identitas'
    )
  );
