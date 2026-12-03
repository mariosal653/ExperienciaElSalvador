import { unstable_cache } from 'next/cache'
import { prisma } from '../db'
import { experiences as seedExperiences, type Experience } from '../data'
import { getExperienceDetails, type ExperienceDetails } from '../experience-details'
import { rowToExperience, toDetails, type CatalogRow } from './row'
import type { RefineIndex } from '../catalog-filters'
import type { CatalogSnapshot } from '../../components/catalog/catalog-provider'

/**
 * De dónde sale el catálogo. SOLO SERVIDOR.
 *
 * La base manda. lib/data.ts se queda como SEMILLA (el contenido con el
 * que nace la tabla) y como RESPALDO: si la base no responde —durante el
 * build, o en un corte— el sitio se dibuja con el catálogo del código en
 * vez de quedarse en blanco. Un catálogo de ayer es mejor que un 500.
 *
 * La lectura va envuelta en `unstable_cache` con la etiqueta «catalog»:
 * las páginas públicas se siguen generando estáticas y no hay una consulta
 * por visita. Cuando el panel guarda un cambio llama a `revalidateCatalog()`
 * y todas esas páginas se vuelven a generar: por eso ya no hace falta
 * desplegar para cambiar un precio.
 */

export const CATALOG_TAG = 'catalog'

/** Cada cuánto se vuelve a mirar la base aunque nadie toque nada. */
const REVALIDATE_SECONDS = 300

export type CatalogData = {
  /** Todas, incluidas las ocultas: hacen falta para nombrar reservas antiguas. */
  experiences: Experience[]
  /** Las públicas, en orden editorial. */
  catalog: Experience[]
  /** Ficha larga por id. */
  details: Record<string, ExperienceDetails>
  /** 'db' si salió de la base; 'code' si se usó el respaldo. */
  source: 'db' | 'code'
}

/** El respaldo: exactamente lo que había antes de que existiera la tabla. */
function fromCode(): CatalogData {
  const details: Record<string, ExperienceDetails> = {}
  for (const experience of seedExperiences) {
    const found = getExperienceDetails(experience.id)
    if (found) details[experience.id] = found
  }
  return {
    experiences: seedExperiences,
    catalog: seedExperiences.filter((item) => !item.hidden),
    details,
    source: 'code',
  }
}

async function readFromDatabase(): Promise<CatalogData> {
  const rows = (await prisma.catalogExperience.findMany({
    orderBy: { position: 'asc' },
  })) as unknown as CatalogRow[]

  // Tabla vacía = todavía no se ha sembrado. Mejor el catálogo del código
  // que una web sin un solo tour.
  if (rows.length === 0) return fromCode()

  const experiences = rows.map(rowToExperience)
  const details: Record<string, ExperienceDetails> = {}
  for (const row of rows) {
    const parsed = toDetails(row.details)
    if (parsed) details[row.id] = parsed
  }

  return {
    experiences,
    catalog: experiences.filter((item) => !item.hidden),
    details,
    source: 'db',
  }
}

const cached = unstable_cache(
  async (): Promise<CatalogData> => {
    try {
      return await readFromDatabase()
    } catch (error) {
      // No se relanza: un fallo de base no debe tumbar el build ni la
      // portada. Queda en el registro y el panel avisa de que está
      // sirviendo el respaldo.
      console.error('[catalog] no se pudo leer la base, se usa lib/data.ts', error)
      return fromCode()
    }
  },
  ['catalog-data'],
  { tags: [CATALOG_TAG], revalidate: REVALIDATE_SECONDS },
)

export function getCatalogData(): Promise<CatalogData> {
  return cached()
}

/** Las públicas, listas para pintar. */
export async function getPublicCatalog(): Promise<Experience[]> {
  return (await getCatalogData()).catalog
}

/** Una experiencia por id, incluidas las ocultas (enlaces antiguos). */
export async function findExperienceById(id: string): Promise<Experience | null> {
  const data = await getCatalogData()
  return data.experiences.find((item) => item.id === id) ?? null
}

/** La ficha larga de una experiencia, o null si no tiene. */
export async function getDetailsById(id: string): Promise<ExperienceDetails | null> {
  return (await getCatalogData()).details[id] ?? null
}

/**
 * Lo que baja al navegador: las experiencias públicas y el índice mínimo
 * de filtros. Las fichas largas se quedan en el servidor (ver
 * components/catalog/catalog-provider.tsx).
 */
export async function getCatalogSnapshot(): Promise<CatalogSnapshot> {
  const data = await getCatalogData()
  const refine: RefineIndex = {}
  for (const [id, info] of Object.entries(data.details)) {
    refine[id] = { minAge: info.minAge, difficulty: info.difficulty }
  }
  return { experiences: data.catalog, refine }
}
