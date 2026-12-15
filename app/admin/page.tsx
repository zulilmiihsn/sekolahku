import { redirect } from 'next/navigation'
import AdminDashboardClient from './AdminDashboardClient'
import { verifyAdminSession } from '../utils/auth'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const session = await verifyAdminSession()
  if (!session) {
    redirect('/admin/masuk')
  }

  return <AdminDashboardClient />
}
