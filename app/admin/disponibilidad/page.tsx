import { requireAdmin } from '@/lib/admin/session'
import { findManageable, getBoard, manageableExperiences, parseMonth } from '@/lib/admin/availability'
import { AvailabilityBoard } from '@/components/admin/availability-board'

/**
 * Disponibilidad por experiencia y mes.
 *
 * `force-dynamic` porque son datos en vivo: un mes cacheado enseñaría
 * plazas que ya se vendieron.
 */

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Disponibilidad' }

export default async function AvailabilityPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string | string[]; mes?: string | string[]; error?: string | string[] }>
}) {
  await requireAdmin('/admin/disponibilidad')

  const params = await searchParams
  const id = Array.isArray(params.id) ? params.id[0] : params.id
  const experience = await findManageable(id)
  if (!experience) {
    return <p className="text-sm text-muted">No hay experiencias en el catálogo.</p>
  }

  const board = await getBoard(experience, parseMonth(params.mes))
  const error = Array.isArray(params.error) ? params.error[0] : params.error

  return <AvailabilityBoard board={board} experiences={await manageableExperiences()} error={error} />
}
