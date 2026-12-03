import {
  categories,
  destinations,
  normalize,
  type CategoryId,
  type Destination,
  type Experience,
} from './data'

/**
 * Buscador del catálogo.
 *
 * El campo dice «Destino o experiencia» desde el primer día, pero solo
 * sabía mirar la lista de destinos: escribir «surf» encontraba Surf City y
 * no las clases de surf de El Zonte, y «playa» —en un sitio bilingüe con
 * cinco tours de playa— no encontraba nada.
 *
 * Aquí se arma, para cada experiencia, un texto donde buscar: su nombre en
 * los dos idiomas, el destino y su región, la categoría, la etiqueta, los
 * puntos destacados, las palabras de su propio identificador y una lista
 * de sinónimos por categoría en español e inglés. Se busca sin tildes y
 * sin distinguir mayúsculas, y hay que encontrar TODAS las palabras que se
 * escriben, no una cualquiera: «surf zonte» debe dejar una sola opción.
 */

/**
 * Sinónimos por categoría, en los dos idiomas. Son las palabras con las
 * que la gente busca de verdad —«beach», «waterfall», «sunrise»— y que no
 * aparecen en el nombre de ningún tour.
 */
const CATEGORY_KEYWORDS: Record<CategoryId, string> = {
  playas:
    'playa playas beach beaches mar sea costa coast surf surfing surfear ola olas waves wave arena sand atardecer sunset snorkel nadar swim',
  volcanes:
    'volcan volcanes volcano volcanoes crater lava hike hiking senderismo caminata trekking amanecer sunrise montana mountain cumbre summit mirador viewpoint',
  cultura:
    'cultura culture historia history historico colonial pueblo pueblos town towns village iglesia church museo museum ruinas ruins unesco patrimonio heritage cafe coffee artesania crafts gastronomia food comida',
  aventura:
    'aventura adventure cascada cascadas waterfall waterfalls catarata kayak jetski jet ski lancha boat 4x4 offroad bosque forest naturaleza nature selva senderos trails parque park wildlife fauna',
}

/** Palabras sueltas del identificador: «santa-ana-playa-los-almendros» → «playa». */
function idWords(id: string): string {
  return id.replace(/-/g, ' ')
}

/** Todo el texto donde se puede encontrar una experiencia, ya normalizado. */
function haystack(experience: Experience): string {
  const destination = destinations.find((item) => item.name === experience.destination)
  const category = categories.find((item) => item.id === experience.category)

  const parts = [
    experience.title,
    experience.name.ES,
    experience.name.EN,
    experience.destination,
    destination?.region.ES ?? '',
    destination?.region.EN ?? '',
    category?.label.ES ?? '',
    category?.label.EN ?? '',
    experience.tag?.ES ?? '',
    experience.tag?.EN ?? '',
    ...experience.highlights.ES,
    ...experience.highlights.EN,
    idWords(experience.id),
    CATEGORY_KEYWORDS[experience.category],
  ]

  return normalize(parts.join(' '))
}

/**
 * El texto PROPIO de la experiencia: su nombre en los dos idiomas, el
 * destino y las palabras de su identificador. Sirve para ordenar: quien
 * escribe «cascadas» quiere antes «Cascadas de Tamanique» que los demás
 * tours de aventura, que solo coinciden por el sinónimo de su categoría.
 */
function ownText(experience: Experience): string {
  return normalize(
    [experience.title, experience.name.ES, experience.name.EN, experience.destination, idWords(experience.id)].join(' '),
  )
}

type Entry = { experience: Experience; text: string; own: string }

/**
 * El índice se arma una vez por catálogo y se guarda contra el propio
 * array. El catálogo ya no es una constante del código —viene de la base y
 * llega como prop—, pero dentro de una página es el mismo objeto en cada
 * tecla que se pulsa, así que el WeakMap evita rehacer diecisiete textos
 * por pulsación y se vacía solo cuando llega un catálogo nuevo.
 */
const INDEX_CACHE = new WeakMap<Experience[], Entry[]>()

function indexOf(list: Experience[]): Entry[] {
  const cached = INDEX_CACHE.get(list)
  if (cached) return cached
  const index = list.map((experience) => ({
    experience,
    text: haystack(experience),
    own: ownText(experience),
  }))
  INDEX_CACHE.set(list, index)
  return index
}

/** El mismo texto para un destino: su nombre y su región en los dos idiomas. */
function destinationHaystack(destination: Destination): string {
  return normalize([destination.name, destination.region.ES, destination.region.EN].join(' '))
}

const DESTINATION_INDEX = destinations.map((destination) => ({
  destination,
  text: destinationHaystack(destination),
}))

/** Hay que encontrar todas las palabras escritas, en cualquier orden. */
function matchesAll(text: string, words: string[]): boolean {
  return words.every((word) => text.includes(word))
}

function words(term: string): string[] {
  return normalize(term).split(/\s+/).filter(Boolean)
}

export type CatalogSuggestions = {
  destinations: Destination[]
  experiences: Experience[]
}

/**
 * Sugerencias para el campo de búsqueda: primero los destinos que
 * coinciden, después las experiencias.
 *
 * Sin texto devuelve todos los destinos y ninguna experiencia: la lista
 * inicial sigue siendo «a dónde quieres ir», que es la pregunta con la que
 * empieza casi todo el mundo, y no una lista de diecisiete tours.
 */
export function searchCatalog(term: string, list: Experience[], limit = 6): CatalogSuggestions {
  const needle = words(term)
  if (needle.length === 0) return { destinations, experiences: [] }

  return {
    destinations: DESTINATION_INDEX.filter((entry) => matchesAll(entry.text, needle)).map((entry) => entry.destination),
    experiences: indexOf(list)
      .filter((entry) => matchesAll(entry.text, needle))
      // Primero las que se llaman así; después las que solo coinciden por
      // sinónimo. `sort` de V8 es estable, así que a igual puntuación
      // mandan el orden editorial del catálogo.
      .map((entry) => ({ entry, score: matchesAll(entry.own, needle) ? 0 : 1 }))
      .sort((a, b) => a.score - b.score)
      .map(({ entry }) => entry.experience)
      .slice(0, limit),
  }
}

/** ¿Hay algo que ofrecer para lo que se escribió? */
export function hasSuggestions(suggestions: CatalogSuggestions): boolean {
  return suggestions.destinations.length > 0 || suggestions.experiences.length > 0
}
