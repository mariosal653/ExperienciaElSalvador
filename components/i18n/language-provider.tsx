'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Locale } from '@/lib/data'
import { HTML_LANG, LOCALE_COOKIE, localeFromPathname, withLocale } from '@/lib/i18n'

/**
 * Idioma de la interfaz.
 *
 * Lo manda la URL: `/es/...` es español y todo lo demás es inglés, que es
 * el idioma por defecto del sitio. Antes era estado del cliente guardado
 * en localStorage, y eso dejaba la página en español bajo una dirección y
 * unos metadatos ingleses: ni se podía compartir, ni Google la veía.
 *
 * Las páginas privadas (checkout, cuenta, reserva, acceso) no se duplican
 * en dos árboles, así que ahí manda la cookie que deja escrita el cambio
 * de idioma. Es una cookie y no localStorage porque el servidor también la
 * lee para redirigir la portada al idioma del visitante.
 */

const DEFAULT_LOCALE: Locale = 'EN'

type LanguageContextValue = {
  lang: Locale
  /** La ruta actual en el otro idioma, para el selector. */
  hrefFor: (locale: Locale) => string
  /** ¿La URL manda, o estamos en una página que sigue la cookie? */
  fromUrl: boolean
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: DEFAULT_LOCALE,
  hrefFor: () => '/',
  fromUrl: true,
})

function isLocale(value: unknown): value is Locale {
  return value === 'ES' || value === 'EN'
}

function readCookie(): Locale | null {
  if (typeof document === 'undefined') return null
  const match = document.cookie.match(/(?:^|;\s*)lang=(EN|ES)/)
  return match && isLocale(match[1]) ? match[1] : null
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? '/'
  const urlLocale = localeFromPathname(pathname)

  // En las páginas que no se duplican el idioma sale de la cookie, que no
  // existe en el servidor: se arranca en inglés y se corrige al montar,
  // igual que antes, para no romper la hidratación.
  const [cookieLocale, setCookieLocale] = useState<Locale>(DEFAULT_LOCALE)

  useEffect(() => {
    const stored = readCookie()
    if (stored) setCookieLocale(stored)
  }, [])

  const lang = urlLocale ?? cookieLocale

  // La cookie sigue a la URL: así el checkout y la cuenta continúan en el
  // idioma en el que el visitante venía navegando.
  useEffect(() => {
    if (!urlLocale) return
    document.cookie = `${LOCALE_COOKIE}=${urlLocale}; path=/; max-age=31536000; samesite=lax`
  }, [urlLocale])

  // <html lang> correcto: lo usan los lectores de pantalla y los buscadores.
  useEffect(() => {
    document.documentElement.lang = HTML_LANG[lang]
  }, [lang])

  const value = useMemo<LanguageContextValue>(
    () => ({
      lang,
      fromUrl: urlLocale !== null,
      hrefFor: (locale) => withLocale(pathname, locale),
    }),
    [lang, pathname, urlLocale],
  )

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext)
}
