import type { Metadata } from 'next'
import { CatalogRoute, catalogMetadata } from '@/app/_pages/catalog'

/** Catálogo completo en ESPAÑOL. La página está en app/_pages/catalog.tsx. */

/*
  Dinámica a propósito. La página se dibuja a partir del `?filtro=` de la
  URL, y con generación estática ese parámetro no existe todavía: el límite
  de Suspense se quedaba en su estado vacío y el HTML salía SIN una sola
  experiencia. Se veía bien en el navegador, porque los filtros se aplican
  al hidratar, pero un buscador —y el objetivo de esta página es que la
  indexen— recibía una página en blanco.

  Dibujándola en cada petición, las tarjetas van en el HTML. No es caro: la
  lectura del catálogo está cacheada (ver lib/catalog/source.ts), así que
  esto es solo render, sin consulta a la base.
*/
export const dynamic = 'force-dynamic'

export const metadata: Metadata = catalogMetadata('ES')

export default function Page() {
  return <CatalogRoute locale="ES" />
}
