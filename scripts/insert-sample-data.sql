-- Sample seed data aligned with the current Sekolahku Supabase schema.
-- Safe to run on an empty database for demo/staging environments.
-- NOTE: Do NOT seed default admin passwords in SQL; create admin accounts
-- with a strong bcrypt hash using a dedicated local script or Supabase dashboard.

INSERT INTO "Setting" (key, value)
VALUES
  ('site_name', 'SMA Nusantara Cendekia'),
  ('deskripsi', 'Lembaga pendidikan menengah yang menumbuhkan keunggulan akademik, disiplin, dan karakter berlandaskan Kurikulum Merdeka.'),
  ('jumlah_siswa', '720'),
  ('jumlah_guru', '48'),
  ('jumlah_staff', '14'),
  ('kontak_alamat', 'Jl. Pendidikan No. 123, Jakarta Selatan'),
  ('kontak_email', 'info@smanusantara.sch.id'),
  ('kontak_telepon', '(021) 789-1234'),
  ('kontak_lat', '-6.261493'),
  ('kontak_lng', '106.810600')
ON CONFLICT (key) DO NOTHING;

INSERT INTO "Guru" (nama, jabatan, kategori, foto)
VALUES
  ('Dr. Ahmad Wijaya, M.Pd.', 'Kepala Sekolah', 'kepala_sekolah', ''),
  ('Budi Santoso, M.Pd.', 'Wakil Kepala Bidang Kurikulum', 'wakil_kepala', ''),
  ('Nadia Kusuma, S.Pd.', 'Wakil Kepala Bidang Kesiswaan', 'wakil_kepala', ''),
  ('Hendra Gunawan, S.E.', 'Kepala Tata Usaha', 'staff', ''),
  ('Siti Rahmawati, M.Si.', 'Guru Matematika', 'guru', ''),
  ('Rizky Pratama, S.Kom.', 'Guru Informatika & Robotika', 'guru', '');

INSERT INTO "Program" (nama, deskripsi, kategori, durasi, target, manfaat, persyaratan, biaya, aktif)
VALUES
  (
    'Kelas Riset & Sains Terapan',
    'Pembinaan karya ilmiah remaja, eksperimen laboratorium terpadu, dan persiapan olimpiade sains nasional.',
    'Akademik',
    '3 Tahun',
    'Siswa kelas X–XII peminatan MIPA',
    'Pendampingan riset mingguan dan publikasi karya ilmiah',
    'Minat riset dan nilai sains memadai',
    'Termasuk biaya pendidikan reguler',
    true
  ),
  (
    'Kelas Digital & Rekayasa Perangkat Lunak',
    'Pengenalan pemrograman modern, literasi data, dan proyek aplikasi praktis untuk kebutuhan sekolah.',
    'Teknologi',
    '3 Tahun',
    'Seluruh siswa lintas peminatan',
    'Portofolio proyek teknologi dan sertifikasi dasar',
    'Mengikuti seleksi minat awal semester',
    'Termasuk biaya pendidikan reguler',
    true
  );

INSERT INTO "Fasilitas" (nama, deskripsi, kategori, kapasitas, status, foto)
VALUES
  ('Laboratorium Komputer Terpadu', 'Dilengkapi 40 unit komputer modern dan jaringan serat optik untuk praktik informatika serta asesmen.', 'Teknologi', 40, 'tersedia', ''),
  ('Perpustakaan & Ruang Baca Digital', 'Koleksi buku pelajaran, referensi ilmiah, dan ruang diskusi nyaman ber-AC.', 'Akademik', 80, 'tersedia', ''),
  ('Laboratorium Sains (Fisika, Kimia, Biologi)', 'Sarana praktikum standar nasional untuk mendukung eksperimen kurikulum.', 'Akademik', 36, 'tersedia', '');

INSERT INTO "Ekstrakurikuler" (nama, deskripsi, kategori, jadwal, pembina, status)
VALUES
  ('Klub Robotika & Pemrograman', 'Merancang mikrokontroler, otomasi sederhana, dan latihan lomba teknologi tingkat pelajar.', 'teknologi', 'Rabu, 15.30–17.00 WIB', 'Rizky Pratama, S.Kom.', 'active'),
  ('Karya Ilmiah Remaja (KIR)', 'Pelatihan metodologi penelitian, penulisan makalah ilmiah, dan presentasi riset.', 'akademik', 'Jumat, 15.00–16.30 WIB', 'Siti Rahmawati, M.Si.', 'active');

INSERT INTO "Prestasi" (judul, deskripsi, kategori, tingkat, tahun, pencapaian, foto)
VALUES
  ('Juara 1 Olimpiade Sains Provinsi Bidang Matematika', 'Perolehan medali emas tingkat provinsi pada ajang kompetisi sains pelajar tahunan.', 'Akademik', 'Provinsi', 2025, 'Medali Emas', ''),
  ('Juara 2 Lomba Karya Ilmiah Remaja Nasional', 'Inovasi sistem pemantauan kualitas air berbasis sensor hemat energi.', 'Akademik', 'Nasional', 2025, 'Juara II Nasional', '');

INSERT INTO "Berita" (judul, deskripsi, konten, gambar, tanggal, status)
VALUES
  (
    'Pembukaan Penerimaan Peserta Didik Baru (PPDB) Tahun Ajaran Baru',
    'Pendaftaran siswa baru gelombang pertama resmi dibuka secara daring melalui portal PPDB sekolah.',
    E'## Jadwal & Alur Pendaftaran\n\nPendaftaran Peserta Didik Baru (PPDB) kini dapat dilakukan secara daring melalui menu **Daftar PPDB**.\n\n- Siapkan data calon siswa dan orang tua/wali\n- Simpan nomor registrasi resmi untuk memantau status\n- Cetak bukti pendaftaran sebagai berkas verifikasi di sekolah',
    '',
    NOW(),
    'published'
  );
