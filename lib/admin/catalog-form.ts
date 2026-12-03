import { z } from 'zod'
import { categories, destinations, type Experience } from '../data'
import type { Difficulty, ExperienceDetails, ItineraryStep } from '../experience-details'

/**
 * El formulario del catálogo: de lo que se escribe en /admin/catalogo a lo
 * que se guarda, y vuelta.
 *
 * Las listas se escriben UNA POR LÍNEA en un área de texto, no con
 * botones de «añadir otro». Es lo que ya hace cualquiera en un bloc de
 * notas, se pega desde un correo de un golpe y no hay que aprender nada.
 * El itinerario y la galería usan la misma idea con campos separados por
 * una barra: «07:00 | texto en español | texto en inglés».
 *
 * TODO lo que llega se valida aquí: el formulario es del panel, pero una
 * acción de servidor se puede llamar a mano.
 */

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const TIME = /^\d{1,2}:\d{2}$/

const DESTINATION_NAMES = destinations.map((item) => item.name)
const CATEGORY_IDS = categories.map((item) => item.id)

/** Una línea por elemento; se quitan las vacías y los espacios de los bordes. */
export function toLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
}

export function fromLines(list: string[] | undefined): string {
  return (list ?? []).join('\n')
}

/** «07:00 | sube al cráter | climb to the crater» */
export function itineraryToText(steps: ItineraryStep[] | undefined): string {
  return (steps ?? []).map((step) => `${step.time} | ${step.text.ES} | ${step.text.EN}`).join('\n')
}

export function galleryToText(gallery: ExperienceDetails['gallery'] | undefined): string {
  return (gallery ?? []).map((photo) => `${photo.src} | ${photo.alt.ES} | ${photo.alt.EN}`).join('\n')
}

/** Parte una línea en sus tres campos. Devuelve null si falta alguno. */
function splitThree(line: string): [string, string, string] | null {
  const parts = line.split('|').map((part) => part.trim())
  if (parts.length < 3) return null
  // Lo que sobre se vuelve a unir en el último campo: así un texto con una
  // barra dentro no rompe la línea entera.
  return [parts[0], parts[1], parts.slice(2).join(' | ')]
}

const optionalText = z.string().trim().optional().default('')

export const catalogSchema = z.object({
  id: z.string().trim().regex(SLUG, 'El identificador va en minúsculas y con guiones: «cascadas-tamanique»'),
  title: z.string().trim().min(3, 'Falta el nombre canónico'),
  nameEs: z.string().trim().min(3, 'Falta el nombre en español'),
  nameEn: z.string().trim().min(3, 'Falta el nombre en inglés'),
  destination: z.enum(DESTINATION_NAMES as [string, ...string[]]),
  category: z.enum(CATEGORY_IDS as [string, ...string[]]),
  booking: z.enum(['online', 'quote']),
  priceUsd: z.number().int().min(1).max(5000).nullable(),
  durationHours: z.number().int().min(1).max(24),
  maxPeople: z.number().int().min(1).max(60),
  weekdays: z.array(z.number().int().min(0).max(6)).min(1, 'Marca al menos un día de salida'),
  image: z.string().trim().min(1, 'Falta la foto principal'),
  imageAltEs: z.string().trim().min(3, 'Describe la foto en español'),
  imageAltEn: z.string().trim().min(3, 'Describe la foto en inglés'),
  tagEs: optionalText,
  tagEn: optionalText,
  descriptionEs: z.string().trim().min(20, 'La descripción en español es demasiado corta'),
  descriptionEn: z.string().trim().min(20, 'La descripción en inglés es demasiado corta'),
  highlightsEs: z.array(z.string()).max(6),
  highlightsEn: z.array(z.string()).max(6),
  hidden: z.boolean(),
  transportIncluded: z.boolean(),
  replacedBy: z.string().trim().nullable(),
  position: z.number().int().min(0).max(999),
})

export type CatalogInput = z.infer<typeof catalogSchema>

function int(value: FormDataEntryValue | null): number {
  return Number(String(value ?? '').trim())
}

function text(value: FormDataEntryValue | null): string {
  return String(value ?? '').trim()
}

/** Lo que llega del formulario, ya con la forma del esquema. */
export function readCatalogForm(formData: FormData) {
  const price = text(formData.get('priceUsd'))
  const replaced = text(formData.get('replacedBy'))

  return catalogSchema.safeParse({
    id: text(formData.get('id')),
    title: text(formData.get('title')),
    nameEs: text(formData.get('nameEs')),
    nameEn: text(formData.get('nameEn')),
    destination: text(formData.get('destination')),
    category: text(formData.get('category')),
    booking: text(formData.get('booking')),
    // Vacío = «precio a consultar», que es un estado real del catálogo.
    priceUsd: price === '' ? null : int(price),
    durationHours: int(formData.get('durationHours')),
    maxPeople: int(formData.get('maxPeople')),
    weekdays: formData.getAll('weekdays').map((day) => Number(day)),
    image: text(formData.get('image')),
    imageAltEs: text(formData.get('imageAltEs')),
    imageAltEn: text(formData.get('imageAltEn')),
    tagEs: text(formData.get('tagEs')),
    tagEn: text(formData.get('tagEn')),
    descriptionEs: text(formData.get('descriptionEs')),
    descriptionEn: text(formData.get('descriptionEn')),
    highlightsEs: toLines(text(formData.get('highlightsEs'))),
    highlightsEn: toLines(text(formData.get('highlightsEn'))),
    hidden: formData.get('hidden') === 'on',
    transportIncluded: formData.get('transportIncluded') === 'on',
    replacedBy: replaced === '' ? null : replaced,
    position: int(formData.get('position')),
  })
}

const DIFFICULTIES: Difficulty[] = ['easy', 'moderate', 'challenging']

/**
 * La ficha larga. Es OPCIONAL: una experiencia puede publicarse sin ella y
 * su página se dibuja igual, solo que sin itinerario ni galería. Por eso
 * aquí nada tumba el guardado: lo que no se entienda se descarta.
 */
export function readDetailsForm(formData: FormData): ExperienceDetails | null {
  const meetingEs = text(formData.get('meetingNameEs'))
  const meetingEn = text(formData.get('meetingNameEn'))
  const mapQuery = text(formData.get('mapQuery'))
  const difficulty = text(formData.get('difficulty')) as Difficulty

  // Sin punto de encuentro no hay ficha larga que valga: es el dato por el
  // que más se pregunta por WhatsApp.
  if (!meetingEs || !meetingEn || !mapQuery) return null

  const itinerary: ItineraryStep[] = toLines(text(formData.get('itinerary')))
    .flatMap((line) => {
      const parts = splitThree(line)
      if (!parts || !TIME.test(parts[0])) return []
      return [{ time: parts[0], text: { ES: parts[1], EN: parts[2] } }]
    })

  const gallery = toLines(text(formData.get('gallery'))).flatMap((line) => {
    const parts = splitThree(line)
    if (!parts || !parts[0].startsWith('/')) return []
    return [{ src: parts[0], alt: { ES: parts[1], EN: parts[2] } }]
  })

  const languages: ('ES' | 'EN')[] = formData
    .getAll('languages')
    .map((value) => String(value))
    .filter((value): value is 'ES' | 'EN' => value === 'ES' || value === 'EN')

  const notesEs = toLines(text(formData.get('notesEs')))
  const notesEn = toLines(text(formData.get('notesEn')))

  return {
    gallery,
    itinerary,
    includes: { ES: toLines(text(formData.get('includesEs'))), EN: toLines(text(formData.get('includesEn'))) },
    excludes: { ES: toLines(text(formData.get('excludesEs'))), EN: toLines(text(formData.get('excludesEn'))) },
    bring: { ES: toLines(text(formData.get('bringEs'))), EN: toLines(text(formData.get('bringEn'))) },
    ...(notesEs.length > 0 || notesEn.length > 0 ? { notes: { ES: notesEs, EN: notesEn } } : {}),
    meetingPoint: { name: { ES: meetingEs, EN: meetingEn }, mapQuery },
    difficulty: DIFFICULTIES.includes(difficulty) ? difficulty : 'moderate',
    minAge: Math.max(0, Math.min(99, int(formData.get('minAge')) || 0)),
    languages: languages.length > 0 ? languages : ['ES'],
  }
}

/** Valores de partida del formulario cuando se edita una experiencia. */
export function toFormValues(experience: Experience, position: number): CatalogInput {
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
    tagEs: experience.tag?.ES ?? '',
    tagEn: experience.tag?.EN ?? '',
    descriptionEs: experience.description.ES,
    descriptionEn: experience.description.EN,
    highlightsEs: experience.highlights.ES,
    highlightsEn: experience.highlights.EN,
    hidden: experience.hidden ?? false,
    transportIncluded: experience.transportIncluded ?? false,
    replacedBy: experience.replacedBy ?? null,
    position,
  }
}

/** Valores de una experiencia nueva: lo razonable para empezar. */
export function emptyFormValues(position: number): CatalogInput {
  return {
    id: '',
    title: '',
    nameEs: '',
    nameEn: '',
    destination: DESTINATION_NAMES[0],
    category: CATEGORY_IDS[0],
    booking: 'quote',
    priceUsd: null,
    durationHours: 5,
    maxPeople: 7,
    weekdays: [0, 1, 2, 3, 4, 5, 6],
    image: '',
    imageAltEs: '',
    imageAltEn: '',
    tagEs: '',
    tagEn: '',
    descriptionEs: '',
    descriptionEn: '',
    highlightsEs: [],
    highlightsEn: [],
    hidden: false,
    transportIncluded: false,
    replacedBy: null,
    position,
  }
}
