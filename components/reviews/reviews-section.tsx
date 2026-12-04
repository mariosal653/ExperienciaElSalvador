'use client'

import { useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Star } from 'lucide-react'
import { ReviewCard } from './review-card'
import { GoogleIcon, FacebookIcon, TikTokIcon } from './platform-icons'
import { useLanguage } from '@/components/i18n/language-provider'
import type { ReviewsPayload } from '@/lib/reviews/types'

/**
 * Sección de opiniones de clientes.
 *
 * Nunca inventa reseñas: si Google no está conectado, muestra un estado
 * vacío que lo dice con claridad. Lo que se ve aquí siempre viene de una
 * plataforma real.
 */
export function ReviewsSection() {
  const { lang } = useLanguage()
  const es = lang === 'ES'

  const [data, setData] = useState<ReviewsPayload | null>(null)
  const [loading, setLoading] = useState(true)
  const trackRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    setLoading(true)

    fetch(`/api/reviews?locale=${lang}`)
      .then((response) => (response.ok ? response.json() : null))
      .then((payload: ReviewsPayload | null) => {
        if (active) setData(payload)
      })
      .catch(() => {
        if (active) setData(null)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [lang])

  function scrollBy(direction: 1 | -1) {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({ left: direction * (track.clientWidth * 0.8), behavior: 'smooth' })
  }

  const reviews = data?.reviews ?? []
  const summary = data?.summary ?? null
  const hasReviews = reviews.length > 0

  return (
    /*
      `pb-10`, no `pb-20`: la sección que sigue en la portada comparte este
      mismo fondo y abre con otros 80 px. Sumados daban 160 px de banda
      vacía del mismo color, que no se lee como respiro sino como un hueco.
    */
    <section id="opiniones" className="bg-surface-mint pb-10 pt-20">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-accent">
              {es ? 'Lo que dicen' : 'What people say'}
            </p>
            <h2 className="max-w-lg text-3xl font-semibold tracking-tight md:text-4xl">
              {es ? (
                <>
                  Viajeros que ya lo <em className="font-serif font-normal">vivieron</em>
                </>
              ) : (
                <>
                  Travelers who have <em className="font-serif font-normal">been there</em>
                </>
              )}
            </h2>
          </div>

          {summary && summary.averageRating !== null && (
            <div className="flex items-center gap-4 rounded-2xl bg-white px-5 py-4 shadow-card">
              <div>
                <p className="text-3xl font-semibold leading-none text-brand">
                  {summary.averageRating.toFixed(1)}
                </p>
                <div className="mt-1.5 flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      size={14}
                      className={star <= Math.round(summary.averageRating ?? 0) ? 'text-gold' : 'text-line'}
                      fill={star <= Math.round(summary.averageRating ?? 0) ? '#f4b942' : 'none'}
                    />
                  ))}
                </div>
              </div>
              <div className="border-l border-line pl-4">
                <GoogleIcon className="h-5 w-5" />
                <p className="mt-1.5 text-xs text-muted">
                  {summary.totalCount !== null
                    ? `${summary.totalCount} ${es ? 'opiniones' : 'reviews'}`
                    : es ? 'en Google' : 'on Google'}
                </p>
              </div>
            </div>
          )}
        </div>

        {loading && (
          <div className="flex gap-5 overflow-hidden" aria-hidden="true">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="h-52 min-w-[17rem] flex-1 animate-pulse rounded-2xl bg-white/70 sm:min-w-[19rem]"
              />
            ))}
          </div>
        )}

        {!loading && hasReviews && (
          <>
            <div className="relative">
              {/*
                `relative` en el carrusel: los textos .sr-only de las tarjetas
                son absolutos y, sin él, se posicionaban respecto al div
                exterior, escapaban del recorte y daban a toda la página en
                móvil ~1 100 px de scroll horizontal.
              */}
              <div
                ref={trackRef}
                className="relative flex snap-x snap-mandatory gap-5 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {reviews.map((review) => (
                  <ReviewCard key={`${review.source}-${review.id}`} review={review} lang={lang} />
                ))}
              </div>

              {reviews.length > 2 && (
                <div className="mt-4 hidden justify-end gap-2 md:flex">
                  <button
                    type="button"
                    onClick={() => scrollBy(-1)}
                    aria-label={es ? 'Opiniones anteriores' : 'Previous reviews'}
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand transition hover:bg-surface-soft"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollBy(1)}
                    aria-label={es ? 'Más opiniones' : 'More reviews'}
                    className="grid h-10 w-10 place-items-center rounded-full border border-line bg-white text-brand transition hover:bg-surface-soft"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              )}
            </div>

            {summary?.profileUrl && (
              <div className="mt-8">
                <a
                  href={summary.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
                >
                  <GoogleIcon className="h-4 w-4" />
                  {es ? 'Ver todas las opiniones en Google' : 'View all reviews on Google'}
                  <ArrowRight size={16} />
                </a>
              </div>
            )}
          </>
        )}

        {!loading && !hasReviews && <NotConnected es={es} payload={data} />}
      </div>
    </section>
  )
}

/**
 * Estado vacío. Deliberadamente sin reseñas de ejemplo: mostrar opiniones
 * inventadas en una página que vende confianza es justo lo contrario de lo
 * que esta sección debe conseguir.
 */
function NotConnected({ es, payload }: { es: boolean; payload: ReviewsPayload | null }) {
  const google = payload?.providers.find((provider) => provider.source === 'google')

  return (
    <div className="rounded-2xl border border-dashed border-line-strong bg-white/70 p-8 text-center md:p-12">
      <div className="mx-auto flex w-fit items-center gap-3 rounded-full bg-white px-4 py-2 shadow-sm">
        <GoogleIcon className="h-5 w-5" />
        <span className="h-4 w-px bg-line" />
        <FacebookIcon className="h-5 w-5 opacity-35" />
        <span className="h-4 w-px bg-line" />
        <TikTokIcon className="h-5 w-5 text-brand opacity-35" />
      </div>

      <p className="mt-5 text-lg font-semibold text-brand">
        {es ? 'Las opiniones aún no están conectadas' : 'Reviews are not connected yet'}
      </p>

      <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-muted">
        {es
          ? 'Esta sección mostrará opiniones reales de Google en cuanto se agreguen las credenciales. No se muestran reseñas de ejemplo a propósito: en una página que vende confianza, una opinión inventada vale menos que un espacio vacío.'
          : 'This section will show real Google reviews as soon as the credentials are added. No sample reviews are shown on purpose: on a page that sells trust, a made-up review is worth less than an empty space.'}
      </p>

      {/*
        El motivo tecnico NO se muestra al visitante: decia cosas como
        «Faltan GOOGLE_PLACES_API_KEY», que es filtrar detalles internos a
        cualquiera que entre. Sigue disponible en /api/reviews para quien
        configure la integracion.
      */}
      {google && !google.configured && (
        <p className="mt-4 text-xs text-muted">
          {es ? 'Integración pendiente de credenciales.' : 'Integration pending credentials.'}
        </p>
      )}
    </div>
  )
}
