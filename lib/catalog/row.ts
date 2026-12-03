import type { CategoryId, Experience } from '../data'
import type { ExperienceDetails } from '../experience-details'

/**
 * Traducción entre la fila de la base y el objeto `Experience` que usa
 * todo el sitio.
 *
 * Está aparte y sin importar Prisma a propósito: es una función pura, se
 * puede probar sin base de datos, y el resto del código sigue hablando el
 * mismo idioma que cuando el catálogo vivía en lib/data.ts. Nada fuera de
 * lib/catalog sabe que hay una tabla detrás.
 *
 * Los textos traducidos se guardan en dos columnas (`nameEs`/`nameEn`) en
 * vez de un JSON: así se pueden buscar, ordenar y corregir desde SQL, que
 * es lo que uno quiere de un panel de administración.
 */

/** La fila tal y como la devuelve Prisma, descrita por su forma. */
export type CatalogRow = {
  id: string
  title: string
  nameEs: string
  nameEn: string
  destination: string
  category: string
  booking: string
  priceUsd: number | null
  durationHours: number
  maxPeople: number
  weekdays: number[]
  image: string
  imageAltEs: string
  imageAltEn: string
  tagEs: string | null
  tagEn: string | null
  descriptionEs: string
  descriptionEn: string
  highlightsEs: string[]
  highlightsEn: string[]
  hidden: boolean
  transportIncluded: boolean
  replacedBy: string | null
  position: number
  details: unknown
}

const CATEGORIES: CategoryId[] = ['playas', 'volcanes', 'cultura', 'aventura']

function toCategory(value: string): CategoryId {
  return (CATEGORIES as string[]).includes(value) ? (value as CategoryId) : 'cultura'
}

function toBooking(value: string): Experience['booking'] {
  return value === 'online' ? 'online' : 'quote'
}

/**
 * ¿El JSON guardado tiene forma de ficha larga?
 *
 * Es una comprobación ligera, no un validador completo: la ficha la
 * escribe el panel, no un desconocido. Lo que se busca es que un JSON
 * medio escrito no tumbe la página de una experiencia.
 */
export function toDetails(value: unknown): ExperienceDetails | undefined {
  if (!value || typeof value !== 'object') return undefined
  const candidate = value as Partial<ExperienceDetails>
  if (!Array.isArray(candidate.itinerary)) return undefined
  if (!candidate.includes || !candidate.meetingPoint) return undefined
  return candidate as ExperienceDetails
}

export function rowToExperience(row: CatalogRow): Experience {
  return {
    id: row.id,
    title: row.title,
    name: { ES: row.nameEs, EN: row.nameEn },
    destination: row.destination,
    category: toCategory(row.category),
    booking: toBooking(row.booking),
    priceUsd: row.priceUsd,
    durationHours: row.durationHours,
    image: row.image,
    imageAlt: { ES: row.imageAltEs, EN: row.imageAltEn },
    // La etiqueta dorada necesita los dos idiomas o ninguno: media
    // etiqueta dejaría la tarjeta en blanco en uno de los dos.
    ...(row.tagEs && row.tagEn ? { tag: { ES: row.tagEs, EN: row.tagEn } } : {}),
    maxPeople: row.maxPeople,
    weekdays: row.weekdays,
    description: { ES: row.descriptionEs, EN: row.descriptionEn },
    highlights: { ES: row.highlightsEs, EN: row.highlightsEn },
    ...(row.hidden ? { hidden: true } : {}),
    ...(row.transportIncluded ? { transportIncluded: true } : {}),
    ...(row.replacedBy ? { replacedBy: row.replacedBy } : {}),
  }
}

/** El camino inverso: lo que se escribe en la base al crear o editar. */
export function experienceToRow(
  experience: Experience,
  position: number,
  details: ExperienceDetails | undefined,
): CatalogRow {
  return {
    id: experience.id,
    title: experience.title,
    nameEs: experience.name.ES,
    nameEn: experience.name.EN,
    destination: experience.destination,
    category: experience.category,
    booking: experience.booking,
    priceUsd: experience.priceUsd,
    durationHours: experience.durationHours,
    maxPeople: experience.maxPeople,
    weekdays: experience.weekdays,
    image: experience.image,
    imageAltEs: experience.imageAlt.ES,
    imageAltEn: experience.imageAlt.EN,
    tagEs: experience.tag?.ES ?? null,
    tagEn: experience.tag?.EN ?? null,
    descriptionEs: experience.description.ES,
    descriptionEn: experience.description.EN,
    highlightsEs: experience.highlights.ES,
    highlightsEn: experience.highlights.EN,
    hidden: experience.hidden ?? false,
    transportIncluded: experience.transportIncluded ?? false,
    replacedBy: experience.replacedBy ?? null,
    position,
    details: details ?? null,
  }
}
