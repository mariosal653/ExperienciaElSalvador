'use client'

import { useState } from 'react'
import Link from '@/components/i18n/link'
import { CalendarCheck, Clock, Heart, MapPin, MessageCircle, ShieldCheck } from 'lucide-react'
import { Picture } from '@/components/ui/picture'
import { SharedName, SharedPhoto } from '@/components/ui/shared-transition'
import { RatingBadge } from '@/components/reviews/rating-badge'
import { experienceName, isBookableOnline, type Experience, type Locale } from '@/lib/data'
import { experienceQuoteWhatsApp } from '@/lib/experience-quote'
import { departureLabel, nextDepartures } from '@/lib/departures'
import { FREE_CANCELLATION_HOURS } from '@/lib/experience-details'
import type { ReviewStats } from '@/lib/reviews/types'

/**
 * Tarjeta de experiencia del catálogo. La usan el inicio y las páginas de
 * destino, para que las dos muestren exactamente lo mismo.
 *
 * Orden de lectura, de más a menos peso: foto → nombre → precio. Todo lo
 * demás (ubicación, duración, cancelación, salida) es apoyo y va en gris:
 * si un dato de apoyo pesa más que el nombre, la cuadrícula se vuelve
 * ilegible de un vistazo.
 */
export function ExperienceCard({
  item,
  lang,
  stats,
  now,
  saved,
  onToggleSave,
  bookQuery,
}: {
  item: Experience
  lang: Locale
  /** `undefined` mientras cargan las valoraciones. */
  stats: ReviewStats | null | undefined
  /** «Hoy» del navegador; null hasta montar (ver la nota en home-view). */
  now: Date | null
  saved: boolean
  onToggleSave: (id: string) => void
  /** Fecha y viajeros ya buscados, para llegar al checkout con ellos. */
  bookQuery?: string
}) {
  const es = lang === 'ES'
  const name = experienceName(item, lang)
  const next = now ? nextDepartures(item.weekdays, 1, now)[0] : undefined
  const detailHref = `/experiences/${item.id}`
  const bookHref = `/checkout/${item.id}${bookQuery ? `?${bookQuery}` : ''}`
  /** Los dos tours del Volcán de Santa Ana se reservan aquí; el resto se cotiza por WhatsApp o correo. */
  const online = isBookableOnline(item)
  /** Sin precio no se muestra «Precio a consultar»: el botón ocupa el pie entero, para que todas las tarjetas queden alineadas. */
  const wide = item.priceUsd === null
  /**
   * Al pulsar, la foto y el nombre vuelan hasta la galería y el título del
   * detalle. Solo la tarjeta pulsada recibe nombre de transición: ver
   * components/ui/shared-transition.tsx. Los enlaces al detalle son <Link>
   * por eso: con un <a> normal la página se recarga y no hay transición.
   */
  const [leaving, setLeaving] = useState(false)
  const leave = () => setLeaving(true)
  /** Cuenta las pulsaciones del corazón: cada una reinicia el pulso (ver globals.css). */
  const [heartPulse, setHeartPulse] = useState(0)

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl bg-surface shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-card-hover">
      {/*
        Proporción fija para todas las tarjetas: las fotos del catálogo van
        de 4:3 a 2:3 y, con una altura suelta, la cuadrícula se descuadraba
        al cambiar de filtro.
      */}
      <div className="relative aspect-[16/10] overflow-hidden bg-surface-mint">
        <Link href={detailHref} onClick={leave} tabIndex={-1} aria-hidden="true" className="block h-full">
          <SharedPhoto name={`experiencia-foto-${item.id}`} enabled={leaving} className="h-full overflow-hidden rounded-t-2xl">
            <Picture
              src={item.image}
              sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
              alt={item.imageAlt[lang]}
              loading="lazy"
              decoding="async"
              width={640}
              height={400}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </SharedPhoto>
        </Link>
        {/* Degradado inferior: sin él, las fotos claras dejan la etiqueta y el corazón sin contraste. */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgb(14_48_53/0.28)_0%,transparent_38%)]" />
        {item.tag && (
          <span className="absolute left-3 top-3 rounded-full bg-gold-soft px-2.5 py-1 text-[11px] font-bold text-brand shadow-sm">
            {item.tag[lang]}
          </span>
        )}
        <button
          onClick={() => {
            setHeartPulse((count) => count + 1)
            onToggleSave(item.id)
          }}
          aria-pressed={saved}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-surface/90 text-brand shadow-sm backdrop-blur-sm transition hover:scale-110 hover:bg-surface active:scale-[0.96]"
          aria-label={`${es ? 'Guardar' : 'Save'} ${name}`}
        >
          <span key={heartPulse} className={heartPulse ? 'heart-pop grid place-items-center' : 'grid place-items-center'}>
            <Heart size={17} fill={saved ? 'var(--color-accent)' : 'none'} className={saved ? 'text-accent' : ''} />
          </span>
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center justify-between gap-2 text-xs text-muted">
          <span className="flex min-w-0 items-center gap-1">
            <MapPin size={13} className="shrink-0 text-faint" aria-hidden="true" />
            <span className="truncate">{item.destination}</span>
          </span>
          <RatingBadge rating={stats?.[item.id]} loading={stats === undefined} lang={lang} />
        </div>

        <SharedName name={`experiencia-nombre-${item.id}`} enabled={leaving}>
          <h3 className="line-clamp-2 min-h-[3.1rem] text-lg font-bold leading-snug text-brand">
            <Link href={detailHref} onClick={leave} className="transition hover:text-accent">{name}</Link>
          </h3>
        </SharedName>

        {/* Apoyo: dos datos en una sola línea de chips, no cuatro renglones. */}
        <ul className="mt-2.5 flex min-h-[5.125rem] content-start flex-wrap items-start gap-x-1.5 gap-y-1 text-[11px]">
          <li className="flex items-center gap-1 rounded-full bg-surface-soft px-2 py-1 text-muted">
            <Clock size={12} aria-hidden="true" />
            {item.durationHours} {es ? 'horas' : 'hours'}
          </li>
          <li className="flex items-center gap-1 rounded-full bg-surface-soft px-2 py-1 text-muted">
            {item.transportIncluded ? (es ? 'Transporte incluido' : 'Transport included') : es ? 'Guía local' : 'Local guide'}
          </li>
          {online ? (
            <li className="flex items-center gap-1 rounded-full bg-success-soft px-2 py-1 text-success">
              <ShieldCheck size={12} aria-hidden="true" />
              {es ? `Cancela gratis ${FREE_CANCELLATION_HOURS} h antes` : `Free cancellation ${FREE_CANCELLATION_HOURS} h before`}
            </li>
          ) : (
            <li className="flex items-center gap-1 rounded-full bg-gold-pale px-2 py-1 font-semibold text-gold-ink">
              <MessageCircle size={12} aria-hidden="true" />
              {es ? 'Bajo cotización' : 'On request'}
            </li>
          )}
        </ul>

        {/*
          Lo que más mueve a reservar: cuándo sale la próxima. Va solo.

          `mb-auto` es lo que alinea la cuadrícula. La tarjeta ya se estira a
          la altura de su fila, pero el hueco sobrante se quedaba AQUÍ
          repartido por los márgenes fijos y el pie flotaba a media altura:
          en una misma fila, los precios y los botones bailaban hasta 32 px
          según si el nombre ocupaba uno o dos renglones, o si la fila de
          chips se partía en dos. Con el hueco absorbido en este punto, el
          pie se apoya en el fondo con su ritmo intacto (mt-4 + pt-3).
        */}
        <p className="mb-auto mt-2.5 flex min-h-[2.25rem] items-start gap-1.5 text-xs text-muted">
          <CalendarCheck size={13} className="text-faint" aria-hidden="true" />
          {!online ? (
            <span className="line-clamp-2">{es ? 'Fecha y precio se confirman por WhatsApp o correo' : 'Date and price confirmed by WhatsApp or email'}</span>
          ) : next ? (
            <span>{es ? 'Próxima salida: ' : 'Next departure: '}<strong className="font-semibold text-brand">{departureLabel(next, lang, now ?? undefined)}</strong></span>
          ) : (
            <span className="h-3 w-24 animate-pulse rounded-full bg-surface-mint" aria-hidden="true" />
          )}
        </p>

        <div className="mt-4 flex min-h-[4.25rem] items-center justify-between gap-2 border-t border-line-soft pt-3">
          {item.priceUsd === null ? null : (
            <span className="flex flex-col">
              <span className="text-[11px] text-muted">{es ? 'Desde' : 'From'}</span>
              <span className="flex items-baseline gap-1">
                <strong className="text-xl font-extrabold leading-none text-brand">${item.priceUsd}</strong>
                <span className="text-[11px] text-muted">{es ? '/ persona' : '/ person'}</span>
              </span>
            </span>
          )}
          {online ? (
            <a
              href={bookHref}
              className={`rounded-full bg-accent px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-accent-dark ${wide ? 'w-full text-center' : ''}`}
            >
              {es ? 'Reservar' : 'Book Now'}
            </a>
          ) : (
            <a
              href={experienceQuoteWhatsApp(item, lang)}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center justify-center gap-1.5 rounded-full border border-accent px-3.5 py-1.5 text-xs font-bold text-accent transition hover:bg-accent hover:text-white ${wide ? 'w-full' : ''}`}
            >
              <MessageCircle size={13} aria-hidden="true" />
              {es ? 'Cotizar' : 'Get a quote'}
            </a>
          )}
        </div>
      </div>
    </article>
  )
}
