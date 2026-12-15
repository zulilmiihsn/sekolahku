import { redirect } from 'next/navigation'
import { verifyAdminSession } from '../utils/auth'
import AdminDashboardClient from './AdminDashboardClient'

export const dynamic = 'force-dynamic'

export default async function AdminDashboardPage() {
  const session = await verifyAdminSession()
  if (!session) {
    redirect('/admin/masuk')
  }

  return <AdminDashboardClient />
}
