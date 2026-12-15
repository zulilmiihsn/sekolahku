import { z } from 'zod'
import { createCrudHandlers } from '../../utils/crudRouteFactory'

const guruSchema = z.object({
  nama: z.string().trim().min(2, 'Nama wajib diisi').max(150),
  jabatan: z.string().trim().min(2, 'Jabatan wajib diisi').max(150),
  foto: z.string().trim().optional().default(''),
  kategori: z.string().trim().min(1).max(60).optional().default('guru'),
})

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  table: 'Guru',
  columns: 'id, nama, jabatan, foto, kategori, created_at',
  cacheType: 'guru',
  createSchema: guruSchema,
})
