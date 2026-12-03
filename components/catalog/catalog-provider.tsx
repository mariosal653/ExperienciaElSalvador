'use client'

import { createContext, useContext, useMemo, type ReactNode } from 'react'
import type { Experience } from '@/lib/data'
import type { RefineIndex } from '@/lib/catalog-filters'
import { destinationPages, type DestinationPage } from '@/lib/destination-details'

/**
 * El catálogo, disponible para toda la interfaz de cliente.
 *
 * Antes las vistas importaban `catalog` de lib/data.ts, una constante del
 * código: para cambiar un precio había que desplegar. Ahora el catálogo
 * sale de la base de datos, lo lee el layout en el servidor y baja una sola
 * vez por aquí. Ninguna vista sabe de dónde vino.
 *
 * Viajan las experiencias públicas y un índice mínimo (edad y dificultad)
 * para los filtros. Las fichas largas —itinerario, galería, qué incluye—
 * NO viajan: solo las necesita la página de detalle, que las recibe como
 * prop desde su propio componente de servidor.
 */

export type CatalogSnapshot = {
  experiences: Experience[]
  refine: RefineIndex
}

type CatalogContextValue = CatalogSnapshot & {
  /** Destinos con experiencias, ya calculados sobre este catálogo. */
  destinations: DestinationPage[]
}

const EMPTY: CatalogContextValue = { experiences: [], refine: {}, destinations: [] }

const CatalogContext = createContext<CatalogContextValue>(EMPTY)

export function CatalogProvider({ value, children }: { value: CatalogSnapshot; children: ReactNode }) {
  const resolved = useMemo<CatalogContextValue>(
    () => ({ ...value, destinations: destinationPages(value.experiences) }),
    [value],
  )
  return <CatalogContext.Provider value={resolved}>{children}</CatalogContext.Provider>
}

export function useCatalog(): CatalogContextValue {
  return useContext(CatalogContext)
}
