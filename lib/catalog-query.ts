import { destinations, emptyCriteria, type SearchCriteria } from './data'
import { emptyRefinements, PRICE_STEPS, type Refinements, type SortKey } from './catalog-filters'

/**
 * Los filtros del catálogo, en la URL.
 *
 * Antes vivían en el estado del componente: no se podían compartir, ni
 * guardar en marcadores, ni usar como destino de un anuncio, ni volver
 * atrás con el botón del navegador. Aquí se traducen en los dos sentidos
 * entre `?destination=…&max=40` y los objetos que ya usaban el buscador
 * (SearchCriteria) y los filtros finos (Refinements).
 *
 * Todo lo que llega de la URL se valida contra el catálogo: un destino que
 * no existe o un orden inventado se descartan en silencio y la página se
 * dibuja con el valor por defecto, nunca vacía ni rota.
 */

export const CATALOG_PATH = '/experiences'

export type CatalogQuery = {
  criteria: SearchCriteria
  refine: Refinements
  sort: SortKey
  /** Solo las guardadas del visitante (vive en el navegador, pero se comparte el estado del filtro). */
  saved: boolean
}

export const emptyQuery: CatalogQuery = {
  criteria: emptyCriteria,
  refine: emptyRefinements,
  sort: 'recommended',
  saved: false,
}

const SORTS: SortKey[] = ['recommended', 'priceAsc', 'priceDesc', 'rating', 'duration']

/** AAAA-MM-DD y nada más: cualquier otra cosa se ignora. */
function readDate(value: string | null): string | null {
  return value && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null
}

/** El nombre exacto de un destino del catálogo, sin distinguir mayúsculas. */
function readDestination(value: string | null): string | null {
  if (!value) return null
  const match = destinations.find((item) => item.name.toLowerCase() === value.toLowerCase())
  return match?.name ?? null
}

function readPeople(value: string | null): number {
  const people = Number(value)
  return Number.isInteger(people) && people >= 1 && people <= 20 ? people : emptyCriteria.people
}

export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  const duration = params.get('duration')
  const max = Number(params.get('max'))
  const sort = params.get('sort')

  return {
    criteria: {
      destination: readDestination(params.get('destination')),
      date: readDate(params.get('date')),
      people: readPeople(params.get('people')),
    },
    refine: {
      duration: duration === 'half' || duration === 'full' ? duration : 'any',
      maxPrice: (PRICE_STEPS as readonly number[]).includes(max) ? max : null,
      family: params.get('family') === '1',
      easy: params.get('easy') === '1',
    },
    sort: SORTS.includes(sort as SortKey) ? (sort as SortKey) : 'recommended',
    saved: params.get('saved') === '1',
  }
}

/**
 * La query en texto. Los valores por defecto NO se escriben: así el
 * catálogo sin filtrar vive en `/experiences` a secas y hay una sola
 * dirección canónica que indexar, no una por combinación vacía.
 */
export function serializeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams()
  const { criteria, refine, sort, saved } = query

  if (criteria.destination) params.set('destination', criteria.destination)
  if (criteria.date) params.set('date', criteria.date)
  if (criteria.people !== emptyCriteria.people) params.set('people', String(criteria.people))
  if (refine.duration !== 'any') params.set('duration', refine.duration)
  if (refine.maxPrice !== null) params.set('max', String(refine.maxPrice))
  if (refine.family) params.set('family', '1')
  if (refine.easy) params.set('easy', '1')
  if (sort !== 'recommended') params.set('sort', sort)
  if (saved) params.set('saved', '1')

  return params.toString()
}

/** `/experiences?…` listo para un enlace. */
export function catalogHref(query: Partial<CatalogQuery> = {}): string {
  const text = serializeCatalogQuery({ ...emptyQuery, ...query })
  return text ? `${CATALOG_PATH}?${text}` : CATALOG_PATH
}

/** ¿Hay algún filtro puesto? Decide si se muestra «Limpiar filtros» y el noindex. */
export function isFilteredQuery(query: CatalogQuery): boolean {
  return serializeCatalogQuery(query) !== ''
}
