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
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
