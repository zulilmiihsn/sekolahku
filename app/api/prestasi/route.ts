import { z } from 'zod'
import { createCrudHandlers } from '../../utils/crudRouteFactory'

const prestasiSchema = z.object({
  judul: z.string().trim().min(2, 'Judul prestasi wajib diisi').max(200),
  deskripsi: z.string().trim().min(2, 'Deskripsi wajib diisi').max(1000),
  kategori: z.string().trim().min(1, 'Kategori wajib diisi').max(80),
  tingkat: z.string().trim().min(1, 'Tingkat wajib diisi').max(80),
  tahun: z.coerce
    .number()
    .int()
    .min(1900)
    .max(2100)
    .optional()
    .default(() => new Date().getFullYear()),
  pencapaian: z.string().trim().min(1, 'Pencapaian wajib diisi').max(150),
  foto: z.string().trim().optional().default(''),
})

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  table: 'Prestasi',
  columns: 'id, judul, deskripsi, kategori, tingkat, tahun, pencapaian, foto, created_at',
  cacheType: 'prestasi',
  createSchema: prestasiSchema,
})
