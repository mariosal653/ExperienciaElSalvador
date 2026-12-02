import { AlertTriangle } from 'lucide-react'
import { requireAdmin } from '@/lib/admin/session'
import { prisma } from '@/lib/db'
import { buildFeeSummary, currentMonthSv } from '@/lib/admin/service-fees'
import { AdminShell } from '@/components/admin/admin-shell'
import { ServiceFeesView } from '@/components/admin/service-fees-view'
import { markFeePaid, unmarkFeePaid } from './actions'

/**
 * /admin/pagos — cuotas mensuales del sitio (desarrollo y hosting).
 * Datos en vivo: cada marca se ve al momento, sin caché.
 *
 * Si la consulta falla, la página NO revienta: muestra el código del error
 * y qué significa. El caso más probable es P2021 (la tabla no existe: la
 * migración 20261202000000_service_fee_payments no se aplicó en la base).
 */

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Pagos del sitio' }

const KNOWN_ERRORS: Record<string, string> = {
  P2021: 'La tabla de pagos todavía no existe en la base de datos: falta aplicar la migración «20261202000000_service_fee_payments» (en Netlify, el build ejecuta «prisma migrate deploy»).',
  P2022: 'A la tabla de pagos le falta una columna: la base no coincide con el esquema. Hay que aplicar las migraciones pendientes.',
  P1001: 'No se pudo conectar con la base de datos.',
}

export default async function ServiceFeesPage() {
  const admin = await requireAdmin('/admin/pagos')

  let recorded
  try {
    recorded = await prisma.serviceFeePayment.findMany({
      select: { month: true, concept: true, amountCents: true, paidAt: true, markedBy: true },
    })
  } catch (error) {
    const code = typeof error === 'object' && error && 'code' in error ? String((error as { code: unknown }).code) : 'desconocido'
    console.error('[admin/pagos] no se pudieron leer los pagos', error)
    return (
      <AdminShell admin={admin}>
        <div className="px-4 py-10 sm:px-6 lg:px-10">
          <h1 className="text-2xl font-medium tracking-tight">Pagos del sitio</h1>
          <p className="mt-6 flex max-w-2xl items-start gap-3 rounded-2xl border border-accent-line bg-accent-soft p-5 text-sm text-accent-deep">
            <AlertTriangle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>
              <strong className="block">No se pudieron cargar los pagos (error {code}).</strong>
              {KNOWN_ERRORS[code] ?? 'Error inesperado de la base de datos. El detalle queda en los registros de funciones de Netlify.'}
            </span>
          </p>
        </div>
      </AdminShell>
    )
  }

  const summary = buildFeeSummary(recorded, currentMonthSv())

  return (
    <AdminShell admin={admin}>
      <ServiceFeesView summary={summary} markPaid={markFeePaid} unmarkPaid={unmarkFeePaid} />
    </AdminShell>
  )
}
