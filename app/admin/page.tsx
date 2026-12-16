import { redirect } from 'next/navigation'
import { verifyAdminSession } from '../utils/auth'
import { queryIdentitasSekolah, querySiteName } from '../utils/queries'
import AdminDashboardClient from './AdminDashboardClient'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const session = await verifyAdminSession()
  if (!session) {
    redirect('/admin/masuk')
  }

  const [siteName, identitas] = await Promise.all([querySiteName(), queryIdentitasSekolah()])

  return <AdminDashboardClient initialSiteName={siteName} initialLogoUrl={identitas.logoUrl} />
}
