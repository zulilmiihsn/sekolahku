CREATE TABLE IF NOT EXISTS "Pesan" (
  id BIGSERIAL PRIMARY KEY,
  nama TEXT NOT NULL,
  kontak TEXT NOT NULL,
  kategori TEXT NOT NULL DEFAULT 'umum'
    CHECK (kategori IN ('ppdb', 'akademik', 'saran', 'pengaduan', 'umum')),
  subjek TEXT NOT NULL,
  isi TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'baru'
    CHECK (status IN ('baru', 'dibaca', 'selesai')),
  catatan_admin TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pesan_created_at
  ON "Pesan" (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pesan_status
  ON "Pesan" (status);

-- Lock down PII: all reads and writes go through server API routes using service_role.
ALTER TABLE "Pesan" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "Pesan" FROM anon, authenticated;
