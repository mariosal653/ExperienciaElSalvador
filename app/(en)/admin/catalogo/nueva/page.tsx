import { requireAdmin } from '@/lib/admin/session'
import { getCatalogData } from '@/lib/catalog/source'
import { emptyFormValues } from '@/lib/admin/catalog-form'
import { CatalogForm } from '@/components/admin/catalog-form'

/** Alta de una experiencia. La ficha vive en components/admin/catalog-form.tsx. */

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Nueva experiencia' }

export default async function NewExperiencePage() {
  await requireAdmin('/admin/catalogo/nueva')

  // Nace al final de la lista: publicar un tour no debe reordenar la
  // portada sin que nadie lo haya pedido.
  const { experiences } = await getCatalogData()

  return <CatalogForm mode="create" values={emptyFormValues(experiences.length)} details={null} />
}
