import { z } from 'zod'
import { createCrudHandlers } from '../../utils/crudRouteFactory'

const fasilitasSchema = z.object({
  nama: z.string().trim().min(2, 'Nama fasilitas wajib diisi').max(150),
  deskripsi: z.string().trim().min(2, 'Deskripsi wajib diisi').max(1000),
  kategori: z.string().trim().min(1, 'Kategori wajib diisi').max(80),
  kapasitas: z.coerce.number().int().min(0).optional().default(0),
  status: z.enum(['tersedia', 'maintenance', 'tidak_tersedia']).optional().default('tersedia'),
  foto: z.string().trim().optional().default(''),
})

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  table: 'Fasilitas',
  columns: 'id, nama, deskripsi, kategori, kapasitas, status, foto, created_at',
  cacheType: 'fasilitas',
  createSchema: fasilitasSchema,
})
