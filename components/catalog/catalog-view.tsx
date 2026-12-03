'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { ArrowUpDown, ChevronDown, Heart, MapPin, RotateCcw, SlidersHorizontal } from 'lucide-react'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { SearchPanel } from '@/components/search/search-panel'
import { ExperienceCard } from '@/components/experience/experience-card'
import { useCatalog } from '@/components/catalog/catalog-provider'
import { useFavorites } from '@/components/favorites/use-favorites'
import { useLanguage } from '@/components/i18n/language-provider'
import { useReviewStats } from '@/components/reviews/use-review-stats'
import { useWhatsAppLead } from '@/components/whatsapp/whatsapp-provider'
import {
  applyRefinements,
  PRICE_STEPS,
  sortExperiences,
  type SortKey,
} from '@/lib/catalog-filters'
import {
  CATALOG_PATH,
  emptyQuery,
  isFilteredQuery,
  parseCatalogQuery,
  serializeCatalogQuery,
  type CatalogQuery,
} from '@/lib/catalog-query'
import { emptyCriteria, filterExperiences, parseLocalDate, type Locale } from '@/lib/data'
import { withLocale } from '@/lib/i18n'

const SORT_LABEL: Record<SortKey, Record<Locale, string>> = {
  recommended: { ES: 'Recomendadas', EN: 'Recommended' },
  priceAsc: { ES: 'Precio: menor a mayor', EN: 'Price: low to high' },
  priceDesc: { ES: 'Precio: mayor a menor', EN: 'Price: high to low' },
  rating: { ES: 'Mejor valoradas', EN: 'Top rated' },
  duration: { ES: 'Más cortas primero', EN: 'Shortest first' },
}

const MONTHS_SHORT: Record<Locale, string[]> = {
  ES: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'],
  EN: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
}

function formatDate(iso: string, lang: Locale): string {
  const date = parseLocalDate(iso)
  if (!date) return iso
  return `${date.getDate()} ${MONTHS_SHORT[lang][date.getMonth()]}`
}

/**
 * Catálogo completo con su propia dirección.
 *
 * Todo filtro que se toca se escribe en la URL (`?destination=Santa Ana&max=40`),
 * así que una búsqueda se puede compartir, guardar en marcadores, volver
 * atrás con el botón del navegador y usarse como destino de un anuncio.
 * Antes los filtros vivían en el estado de la portada y no salían de ahí.
 *
 * Se usa `replace`, no `push`: tocar cuatro filtros seguidos no debe dejar
 * cuatro entradas en el historial. Quien pulse «atrás» vuelve a la página
 * anterior, que es lo que espera.
 */
export function CatalogView() {
  const router = useRouter()
  const params = useSearchParams()
  const { lang } = useLanguage()
  const es = lang === 'ES'
  const stats = useReviewStats()
  const { ids: favorites, toggle: toggleFavorite } = useFavorites()
  const { experiences: catalog, refine: refineIndex } = useCatalog()

  const query = useMemo(() => parseCatalogQuery(new URLSearchParams(params.toString())), [params])
  const { criteria, refine, sort, saved } = query

  /**
   * «Hoy» solo se calcula en el navegador, tras montar: si el servidor y el
   * navegador cayeran en días distintos, la próxima salida no coincidiría
   * y React avisaría de un desajuste de hidratación.
   */
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])

  const update = useCallback(
    (next: Partial<CatalogQuery>) => {
      const text = serializeCatalogQuery({ ...query, ...next })
      const path = withLocale(CATALOG_PATH, lang)
      router.replace(text ? `${path}?${text}` : path, { scroll: false })
    },
    [query, lang, router],
  )

  const results = useMemo(
    () =>
      sortExperiences(
        applyRefinements(filterExperiences(criteria, null, catalog), refine, refineIndex).filter(
          (item) => !saved || favorites.includes(item.id),
        ),
        sort,
        stats,
      ),
    [catalog, refineIndex, criteria, refine, saved, favorites, sort, stats],
  )

  // Si el visitante ya eligió fecha y viajeros, el checkout llega con ellos.
  const bookQuery = useMemo(() => {
    const search = new URLSearchParams()
    if (criteria.date) search.set('date', criteria.date)
    if (criteria.people !== emptyCriteria.people) search.set('people', String(criteria.people))
    return search.toString()
  }, [criteria])

  // Contexto para el widget de WhatsApp: el mensaje llega con lo buscado.
  const { setLead } = useWhatsAppLead()
  useEffect(() => {
    setLead({ lang, destination: criteria.destination, date: criteria.date, people: criteria.people })
  }, [lang, criteria, setLead])

  const filtered = isFilteredQuery(query)

  const chip = (active: boolean) =>
    `shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
      active ? 'border-brand bg-brand text-white' : 'border-line bg-white text-brand hover:bg-surface-mint'
    }`

  return (
    <main className="min-h-screen bg-cream text-brand">
      <SiteHeader />

      {/* Cabecera del catálogo, sobre el verde de marca: el buscador va
          hecho para fondo oscuro y así se reutiliza tal cual. */}
      <section className="bg-brand pb-10 pt-6 text-white">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-gold-soft">
            {es ? 'Catálogo completo' : 'Full catalogue'}
          </p>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight md:text-5xl">
            {es ? (
              <>Todas las <em className="font-serif font-normal text-gold-deep">experiencias</em></>
            ) : (
              <>Every <em className="font-serif font-normal text-gold-deep">experience</em></>
            )}
          </h1>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-white/75">
            {es
              ? 'Filtra por destino, fecha, duración o precio. La dirección guarda tu búsqueda: puedes compartirla o guardarla.'
              : 'Filter by destination, date, duration or price. The address keeps your search, so you can share it or bookmark it.'}
          </p>

          <SearchPanel
            applied={criteria}
            onSearch={(next) => update({ criteria: next })}
            lang={lang}
            showTabs={false}
          />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-20 pt-8 lg:px-8">
        {/* Filtros finos y orden: en móvil se deslizan en horizontal. */}
        <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            className="relative -mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]"
            role="group"
            aria-label={es ? 'Filtros' : 'Filters'}
          >
            <SlidersHorizontal size={16} className="shrink-0 text-muted" aria-hidden="true" />
            <button
              aria-pressed={refine.duration === 'half'}
              onClick={() => update({ refine: { ...refine, duration: refine.duration === 'half' ? 'any' : 'half' } })}
              className={chip(refine.duration === 'half')}
            >
              {es ? 'Medio día (hasta 5 h)' : 'Half day (up to 5 h)'}
            </button>
            <button
              aria-pressed={refine.duration === 'full'}
              onClick={() => update({ refine: { ...refine, duration: refine.duration === 'full' ? 'any' : 'full' } })}
              className={chip(refine.duration === 'full')}
            >
              {es ? 'Día completo' : 'Full day'}
            </button>
            <button
              aria-pressed={refine.family}
              onClick={() => update({ refine: { ...refine, family: !refine.family } })}
              className={chip(refine.family)}
            >
              {es ? 'Para familias' : 'Family friendly'}
            </button>
            <button
              aria-pressed={refine.easy}
              onClick={() => update({ refine: { ...refine, easy: !refine.easy } })}
              className={chip(refine.easy)}
            >
              {es ? 'Dificultad fácil' : 'Easy'}
            </button>
            <label className="relative shrink-0">
              <span className="sr-only">{es ? 'Precio máximo' : 'Maximum price'}</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${refine.maxPrice !== null ? 'text-white' : 'text-brand'}`}
              />
              <select
                value={refine.maxPrice ?? ''}
                onChange={(event) =>
                  update({ refine: { ...refine, maxPrice: event.target.value ? Number(event.target.value) : null } })
                }
                className={`${chip(refine.maxPrice !== null)} cursor-pointer appearance-none pr-8`}
              >
                <option value="">{es ? 'Cualquier precio' : 'Any price'}</option>
                {PRICE_STEPS.map((price) => (
                  <option key={price} value={price}>
                    {es ? `Hasta $${price}` : `Up to $${price}`}
                  </option>
                ))}
              </select>
            </label>
            {favorites.length > 0 && (
              <button
                aria-pressed={saved}
                onClick={() => update({ saved: !saved })}
                className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  saved ? 'border-accent bg-accent text-white' : 'border-line bg-white text-brand hover:bg-surface-mint'
                }`}
              >
                <Heart size={14} fill={saved ? '#fff' : 'none'} />
                {es ? 'Guardadas' : 'Saved'} ({favorites.length})
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <p className="text-sm font-semibold text-muted" aria-live="polite">
              {results.length}{' '}
              {es
                ? results.length === 1 ? 'experiencia' : 'experiencias'
                : results.length === 1 ? 'experience' : 'experiences'}
            </p>
            <label className="flex shrink-0 items-center gap-2 text-xs font-semibold text-muted">
              <ArrowUpDown size={15} aria-hidden="true" />
              <span className="sr-only sm:not-sr-only">{es ? 'Ordenar:' : 'Sort:'}</span>
              <select
                value={sort}
                onChange={(event) => update({ sort: event.target.value as SortKey })}
                className="cursor-pointer rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-brand"
              >
                {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORT_LABEL[key][lang]}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {filtered && (
          <div className="mb-6 flex flex-wrap items-center gap-2">
            {criteria.destination && (
              <span className="flex items-center gap-1.5 rounded-full bg-surface-mint px-3 py-1.5 text-xs font-semibold text-brand">
                <MapPin size={13} />
                {criteria.destination}
              </span>
            )}
            {criteria.date && (
              <span className="rounded-full bg-surface-mint px-3 py-1.5 text-xs font-semibold text-brand">
                {formatDate(criteria.date, lang)}
              </span>
            )}
            {criteria.people !== emptyCriteria.people && (
              <span className="rounded-full bg-surface-mint px-3 py-1.5 text-xs font-semibold text-brand">
                {criteria.people}{' '}
                {es
                  ? criteria.people === 1 ? 'viajero' : 'viajeros'
                  : criteria.people === 1 ? 'traveler' : 'travelers'}
              </span>
            )}
            <button
              onClick={() => update(emptyQuery)}
              className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-bold text-brand transition hover:bg-surface-mint"
            >
              <RotateCcw size={13} />
              {es ? 'Limpiar filtros' : 'Clear filters'}
            </button>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {results.map((item) => (
            <ExperienceCard
              key={item.id}
              item={item}
              lang={lang}
              stats={stats}
              now={now}
              saved={favorites.includes(item.id)}
              onToggleSave={toggleFavorite}
              bookQuery={bookQuery}
            />
          ))}
        </div>

        {results.length === 0 && (
          <div className="rounded-2xl bg-white p-10 text-center shadow-card">
            <p className="text-lg font-semibold text-brand">
              {es ? 'No encontramos experiencias con estos criterios.' : 'No experiences match these filters.'}
            </p>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted">
              {es ? 'Prueba cambiando el destino o las fechas.' : 'Try changing the destination or the dates.'}
            </p>
            <button
              onClick={() => update(emptyQuery)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-dark"
            >
              <RotateCcw size={16} />
              {es ? 'Limpiar filtros' : 'Clear filters'}
            </button>
          </div>
        )}
      </section>

      <SiteFooter />
    </main>
  )
}
