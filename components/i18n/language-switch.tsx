'use client'

import Link from 'next/link'
import { useLanguage } from '@/components/i18n/language-provider'
import { LOCALES } from '@/lib/i18n'

/**
 * Selector de idioma. Un conmutador con las dos opciones a la vista es más
 * claro que un botón que solo muestra el idioma actual: se ve de un vistazo
 * qué idiomas hay y cuál está activo.
 *
 * Son ENLACES de verdad, no botones: cada idioma tiene su propia dirección
 * (`/experiences/x` y `/es/experiences/x`), así que el conmutador navega.
 * Eso lo hace compartible, permite abrir el otro idioma en otra pestaña y
 * deja que los buscadores descubran el árbol español siguiendo el enlace,
 * que es justo lo que no pasaba cuando el idioma era estado del cliente.
 *
 * En las páginas que no se duplican (checkout, cuenta, reserva) el enlace
 * apuntaría a sí mismo: ahí vuelve a ser un botón que cambia la cookie.
 */
export function LanguageSwitch() {
  const { lang, hrefFor, fromUrl } = useLanguage()

  const shell =
    'flex items-center rounded-full border border-white/40 bg-white/10 p-0.5 backdrop-blur-sm'
  const item = (active: boolean) =>
    `rounded-full px-3 py-1 text-xs font-bold transition ${
      active ? 'bg-white text-brand' : 'text-white/80 hover:text-white'
    }`

  if (!fromUrl) return <CookieSwitch />

  return (
    <div role="group" aria-label={lang === 'ES' ? 'Idioma' : 'Language'} className={shell}>
      {LOCALES.map((option) => (
        <Link
          key={option}
          href={hrefFor(option)}
          hrefLang={option === 'ES' ? 'es' : 'en'}
          aria-current={lang === option ? 'true' : undefined}
          className={item(lang === option)}
        >
          {option}
        </Link>
      ))}
    </div>
  )
}

/**
 * Variante para las páginas privadas: no hay a dónde navegar, así que se
 * escribe la cookie y se recarga para que el servidor devuelva los textos
 * del idioma elegido.
 */
function CookieSwitch() {
  const { lang } = useLanguage()

  function choose(option: 'EN' | 'ES') {
    if (option === lang) return
    document.cookie = `lang=${option}; path=/; max-age=31536000; samesite=lax`
    window.location.reload()
  }

  return (
    <div
      role="group"
      aria-label={lang === 'ES' ? 'Idioma' : 'Language'}
      className="flex items-center rounded-full border border-white/40 bg-white/10 p-0.5 backdrop-blur-sm"
    >
      {LOCALES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => choose(option)}
          aria-pressed={lang === option}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            lang === option ? 'bg-white text-brand' : 'text-white/80 hover:text-white'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  )
}
