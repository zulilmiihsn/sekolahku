import { z } from 'zod'
import { createCrudHandlers } from '../../utils/crudRouteFactory'

const programSchema = z.object({
  nama: z.string().trim().min(2, 'Nama program wajib diisi').max(150),
  deskripsi: z.string().trim().min(2, 'Deskripsi wajib diisi').max(1000),
  kategori: z.string().trim().min(1, 'Kategori wajib diisi').max(80),
  durasi: z.string().trim().max(100).optional().default(''),
  target: z.string().trim().max(150).optional().default(''),
  manfaat: z.array(z.string()).optional().default([]),
  persyaratan: z.array(z.string()).optional().default([]),
  biaya: z.coerce.number().min(0).optional().default(0),
  aktif: z.boolean().optional().default(true),
})

export const { GET, POST, PUT, DELETE } = createCrudHandlers({
  table: 'Program',
  columns:
    'id, nama, deskripsi, kategori, durasi, target, manfaat, persyaratan, biaya, aktif, created_at',
  cacheType: 'program',
  createSchema: programSchema,
  publicFilter: { column: 'aktif', value: true },
})
