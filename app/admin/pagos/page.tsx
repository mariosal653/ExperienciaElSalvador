import { requireAdmin } from '@/lib/admin/session'
import { prisma } from '@/lib/db'
import { buildFeeSummary, currentMonthSv } from '@/lib/admin/service-fees'
import { AdminShell } from '@/components/admin/admin-shell'
import { ServiceFeesView } from '@/components/admin/service-fees-view'
import { markFeePaid, unmarkFeePaid } from './actions'

/**
 * /admin/pagos — cuotas mensuales del sitio (desarrollo y hosting).
 * Datos en vivo: cada marca se ve al momento, sin caché.
 */

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Pagos del sitio' }

export default async function ServiceFeesPage() {
  const admin = await requireAdmin('/admin/pagos')

  const recorded = await prisma.serviceFeePayment.findMany({
    select: { month: true, concept: true, amountCents: true, paidAt: true, markedBy: true },
  })
  const summary = buildFeeSummary(recorded, currentMonthSv())

  return (
    <AdminShell admin={admin}>
      <ServiceFeesView summary={summary} markPaid={markFeePaid} unmarkPaid={unmarkFeePaid} />
    </AdminShell>
  )
}
