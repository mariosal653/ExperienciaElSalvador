import { notFound } from 'next/navigation'
import { requireAdmin } from '@/lib/admin/session'
import { getCatalogData } from '@/lib/catalog/source'
import { toFormValues } from '@/lib/admin/catalog-form'
import { CatalogForm } from '@/components/admin/catalog-form'

/** Edición de una experiencia. */

export const dynamic = 'force-dynamic'

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  await requireAdmin(`/admin/catalogo/${id}`)

  const { experiences, details } = await getCatalogData()
  const index = experiences.findIndex((item) => item.id === id)
  if (index === -1) notFound()

  return (
    <CatalogForm
      mode="edit"
      values={toFormValues(experiences[index], index)}
      details={details[id] ?? null}
    />
  )
}
