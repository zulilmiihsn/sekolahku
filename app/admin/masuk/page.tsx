import { queryIdentitasSekolah, querySiteName } from '../../utils/queries'
import AdminLoginClient from './AdminLoginClient'

export const dynamic = 'force-dynamic'

export default async function AdminLoginPage() {
  const [siteName, identitas] = await Promise.all([querySiteName(), queryIdentitasSekolah()])

  return <AdminLoginClient siteName={siteName} logoUrl={identitas.logoUrl} />
}
