import { requireAdmin } from '@/lib/admin/session'
import { getCatalogData } from '@/lib/catalog/source'
import { CatalogTable } from '@/components/admin/catalog-table'

/**
 * El catálogo, editable. `force-dynamic` porque se escribe desde aquí: una
 * versión cacheada enseñaría el precio de antes del último guardado.
 */

export const dynamic = 'force-dynamic'

export const metadata = { title: 'Catálogo' }

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ guardada?: string | string[]; error?: string | string[] }>
}) {
  await requireAdmin('/admin/catalogo')

  const { experiences, source } = await getCatalogData()
  const params = await searchParams
  const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

  return (
    <CatalogTable
      experiences={experiences}
      source={source}
      saved={one(params.guardada)}
      error={one(params.error)}
    />
  )
}
