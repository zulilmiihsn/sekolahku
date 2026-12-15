CREATE TABLE IF NOT EXISTS "Pendaftaran" (
  id BIGSERIAL PRIMARY KEY,
  nama_lengkap TEXT NOT NULL,
  email TEXT NOT NULL,
  telepon TEXT NOT NULL,
  alamat TEXT NOT NULL,
  tanggal_lahir DATE NOT NULL,
  asal_sekolah TEXT DEFAULT '',
  nama_orang_tua TEXT NOT NULL,
  telepon_orang_tua TEXT NOT NULL,
  pekerjaan_orang_tua TEXT DEFAULT '',
  alamat_orang_tua TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'verifikasi', 'diterima', 'ditolak')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Index for admin listing (newest first) and public PPDB status verification (kode + email).
CREATE INDEX IF NOT EXISTS idx_pendaftaran_created_at
  ON "Pendaftaran" (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_pendaftaran_id_email
  ON "Pendaftaran" (id, lower(email));

-- Lock down PII: all reads and writes go through server API routes using service_role.
ALTER TABLE "Pendaftaran" ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE "Pendaftaran" FROM anon, authenticated;
