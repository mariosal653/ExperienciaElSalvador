import type { Locale } from './data'

/**
 * Idioma en la URL.
 *
 * Cada página pública vive en dos direcciones: la inglesa, que es la
 * canónica y no lleva prefijo (`/experiences/x`), y la española, que va
 * bajo `/es` (`/es/experiences/x`). Así cada idioma tiene su propia
 * dirección para compartir, sus propios metadatos y su propia entrada en
 * el sitemap; antes el idioma era estado del cliente y Google solo veía
 * la versión inglesa.
 *
 * Los segmentos NO se traducen a propósito: una sola definición de rutas,
 * un solo sitemap y ningún enlace que se rompa al cambiar de idioma. El
 * prefijo es lo que distingue los dos árboles.
 */

export const LOCALES = ['EN', 'ES'] as const

/** Prefijo del árbol español. El inglés no lleva ninguno. */
export const ES_PREFIX = '/es'

/** Código BCP 47 de cada idioma, para <html lang> y hreflang. */
export const HTML_LANG: Record<Locale, string> = { EN: 'en', ES: 'es' }

/** Cookie con la preferencia, para las páginas que no viven en los dos árboles. */
export const LOCALE_COOKIE = 'lang'

/**
 * Raíces que existen en inglés y en español. El resto del sitio (checkout,
 * cuenta, reservas, panel) es privado, lleva noindex y no se duplica: se
 * muestra en el idioma de la cookie.
 */
export const LOCALIZED_ROOTS = [
  '/about',
  '/destinos',
  '/experiences',
  '/guias',
  '/legal',
  '/servicios',
  '/traslados',
] as const

/** Quita el prefijo de idioma y devuelve la ruta canónica inglesa. */
export function stripLocale(path: string): string {
  if (path === ES_PREFIX) return '/'
  if (path.startsWith(`${ES_PREFIX}/`)) return path.slice(ES_PREFIX.length)
  return path
}

/** ¿Esta ruta (ya sin prefijo) tiene versión en los dos idiomas? */
export function isLocalizedPath(path: string): boolean {
  const base = stripLocale(path)
  if (base === '/') return true
  return LOCALIZED_ROOTS.some((root) => base === root || base.startsWith(`${root}/`))
}

/**
 * Idioma que pide la URL, o `null` si la ruta no es de las que se duplican
 * (ahí manda la cookie).
 */
export function localeFromPathname(path: string): Locale | null {
  if (!isLocalizedPath(path)) return null
  return path === ES_PREFIX || path.startsWith(`${ES_PREFIX}/`) ? 'ES' : 'EN'
}

/**
 * La misma ruta en el idioma pedido. Las rutas que no se duplican se
 * devuelven tal cual: no existe una versión `/es` de `/checkout`.
 */
export function withLocale(path: string, locale: Locale): string {
  // Enlaces externos, anclas y mailto: no se tocan.
  if (!path.startsWith('/')) return path
  const [pathname, rest] = splitPath(path)
  if (!isLocalizedPath(pathname)) return path

  const base = stripLocale(pathname)
  if (locale === 'EN') return `${base}${rest}`
  return `${ES_PREFIX}${base === '/' ? '' : base}${rest}` || ES_PREFIX
}

/** Separa la ruta de su `?query` y su `#ancla`. */
function splitPath(href: string): [string, string] {
  const cut = href.search(/[?#]/)
  return cut === -1 ? [href, ''] : [href.slice(0, cut), href.slice(cut)]
}

/**
 * `alternates` de Next para una página pública: canónica del idioma que se
 * está sirviendo más el par hreflang completo. `x-default` apunta al
 * inglés, que es la versión por defecto del sitio.
 */
export function localeAlternates(path: string, locale: Locale) {
  const en = withLocale(path, 'EN')
  const es = withLocale(path, 'ES')
  return {
    canonical: locale === 'ES' ? es : en,
    languages: { en, es, 'x-default': en },
  }
}

/** La preferencia guardada en la cookie, o el idioma por defecto. */
export function localeFromCookie(value: string | null | undefined): import('./data').Locale {
  return value === 'ES' ? 'ES' : 'EN'
}
