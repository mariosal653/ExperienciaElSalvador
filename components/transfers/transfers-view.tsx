'use client'

import Link from '@/components/i18n/link'
import { ArrowDown, ArrowRight, CalendarX, Car, Clock, Hourglass, MessageCircle, Plane, Users } from 'lucide-react'
import { Picture } from '@/components/ui/picture'
import { SiteHeader } from '@/components/site/site-header'
import { SiteFooter } from '@/components/site/site-footer'
import { QuoteActions } from '@/components/services/quote-actions'
import { useLanguage } from '@/components/i18n/language-provider'
import { vehicle } from '@/lib/services'
import {
  AIRPORT_NAME,
  TRANSFER_FREE_CANCELLATION_HOURS,
  TRANSFER_MAX_PEOPLE,
  transferQuoteDetails,
  transferRoutes,
  type TransferRoute,
} from '@/lib/transfers'
import { buildWhatsAppUrl } from '@/lib/whatsapp'

/**
 * /traslados — traslados privados desde el aeropuerto.
 *
 * Estructura tomada de la página de Tunco Life que el cliente pidió como
 * referencia (héroe, trayectos, por qué nosotros, cómo funciona,
 * condiciones, preguntas frecuentes), con nuestro diseño y NUESTROS datos:
 * precio por vehículo «a consultar», cancelación gratis 24 h antes, espera
 * sin costo si el vuelo se retrasa y servicio 24/7.
 */

const SERVICE_NAME = { ES: 'Traslado al aeropuerto', EN: 'Airport transfer' }

function quoteUrl(route: TransferRoute | null, lang: 'ES' | 'EN') {
  return buildWhatsAppUrl({ lang, service: SERVICE_NAME[lang], details: transferQuoteDetails(route, lang) })
}

export function TransfersView() {
  const { lang } = useLanguage()
  const es = lang === 'ES'

  const perks = [
    { icon: Clock, label: es ? 'Servicio 24/7' : '24/7 service' },
    { icon: Users, label: es ? `Privado, hasta ${TRANSFER_MAX_PEOPLE} personas` : `Private, up to ${TRANSFER_MAX_PEOPLE} people` },
    { icon: CalendarX, label: es ? `Cancelación gratis ${TRANSFER_FREE_CANCELLATION_HOURS} h antes` : `Free cancellation ${TRANSFER_FREE_CANCELLATION_HOURS} h before` },
  ]

  const why = [
    {
      icon: Clock,
      title: es ? 'A cualquier hora' : 'Any time of day',
      text: es
        ? 'Vuelos de madrugada o de noche: el traslado funciona 24 horas, los 7 días.'
        : 'Early-morning or late-night flights: transfers run 24 hours a day, 7 days a week.',
    },
    {
      icon: Hourglass,
      title: es ? 'Si tu vuelo se retrasa, te esperamos' : 'If your flight is late, we wait',
      text: es
        ? 'Seguimos tu llegada y el conductor te espera sin costo extra aunque el vuelo se atrase.'
        : 'We follow your arrival and the driver waits for you at no extra cost even if the flight is delayed.',
    },
    {
      icon: Car,
      title: es ? 'Privado, de puerta a puerta' : 'Private, door to door',
      text: es
        ? `Un vehículo solo para tu grupo, de 1 a ${TRANSFER_MAX_PEOPLE} personas con su equipaje, hasta tu hotel.`
        : `A vehicle just for your group, 1 to ${TRANSFER_MAX_PEOPLE} people with luggage, all the way to your hotel.`,
    },
  ]

  const steps = es
    ? [
        'Escríbenos por WhatsApp o correo con tu vuelo, la fecha, el destino y cuántas personas viajan.',
        'Te confirmamos el precio por vehículo y la hora de recogida.',
        'Te esperamos en el aeropuerto (o en tu hotel, si vas de salida) y te llevamos directo.',
      ]
    : [
        'Write to us by WhatsApp or email with your flight, date, destination and number of travelers.',
        'We confirm the price per vehicle and the pickup time.',
        'We meet you at the airport (or at your hotel, if you are flying out) and drive you straight there.',
      ]

  const faq = es
    ? [
        { q: '¿Cuánto cuesta el traslado?', a: `El precio es por vehículo, no por persona: el mismo para un grupo de 1 a ${TRANSFER_MAX_PEOPLE}. Depende del destino; escríbenos y te lo confirmamos.` },
        { q: '¿Y si mi vuelo llega tarde?', a: 'El conductor te espera sin costo extra. Si puedes, avísanos del retraso por WhatsApp antes de embarcar.' },
        { q: '¿Hay traslados de madrugada?', a: 'Sí. El servicio funciona 24/7, también para vuelos muy temprano o de noche.' },
        { q: '¿Puedo cancelar?', a: `Sí, gratis si nos avisas al menos ${TRANSFER_FREE_CANCELLATION_HOURS} horas antes del traslado.` },
        { q: '¿Llevan a otros destinos?', a: 'Sí. Si tu destino no está en la lista, escríbenos y te cotizamos el trayecto.' },
      ]
    : [
        { q: 'How much is the transfer?', a: `The price is per vehicle, not per person: the same for a group of 1 to ${TRANSFER_MAX_PEOPLE}. It depends on the destination; write to us and we will confirm it.` },
        { q: 'What if my flight is late?', a: 'The driver waits for you at no extra cost. If you can, let us know about the delay on WhatsApp before boarding.' },
        { q: 'Do you do early-morning transfers?', a: 'Yes. The service runs 24/7, including very early or late-night flights.' },
        { q: 'Can I cancel?', a: `Yes, free of charge if you let us know at least ${TRANSFER_FREE_CANCELLATION_HOURS} hours before the transfer.` },
        { q: 'Do you go to other destinations?', a: 'Yes. If your destination is not on the list, write to us and we will quote the route.' },
      ]

  return (
    <div className="min-h-screen bg-cream text-brand">
      <SiteHeader />

      <main>
        {/* Héroe -------------------------------------------------------------- */}
        <section className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
          <div className="overflow-hidden rounded-[2rem] bg-brand text-white shadow-card">
            <div className="grid lg:grid-cols-[1.15fr_.85fr]">
              <div className="p-7 md:p-10 lg:p-12">
                <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[.18em] text-gold-soft">
                  <Plane size={16} aria-hidden="true" />
                  {es ? 'Traslados privados al aeropuerto' : 'Private airport transfers'}
                </p>
                <h1 className="mt-4 text-4xl font-semibold leading-tight tracking-tight md:text-5xl">
                  {es ? (
                    <>Empieza tu viaje <em className="font-serif font-normal text-gold-deep">sin preocupaciones.</em></>
                  ) : (
                    <>Start your trip <em className="font-serif font-normal text-gold-deep">stress-free.</em></>
                  )}
                </h1>
                <p className="mt-5 max-w-xl leading-relaxed text-white/80">
                  {es
                    ? `Del ${AIRPORT_NAME.ES} a tu hotel en la playa, la capital o la montaña, en un vehículo privado con conductor local.`
                    : `From ${AIRPORT_NAME.EN} to your hotel at the beach, in the capital or in the mountains, in a private vehicle with a local driver.`}
                </p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {perks.map(({ icon: Icon, label }) => (
                    <li key={label} className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/15">
                      <Icon size={14} className="text-gold-soft" aria-hidden="true" />
                      {label}
                    </li>
                  ))}
                </ul>
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#trayectos" className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent-dark">
                    {es ? 'Ver trayectos' : 'See routes'} <ArrowDown size={16} aria-hidden="true" />
                  </a>
                  <a
                    href={quoteUrl(null, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-bold text-brand transition hover:bg-cream"
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    {es ? 'Cotizar por WhatsApp' : 'Quote on WhatsApp'}
                  </a>
                </div>
              </div>
              <div className="flex items-center bg-white/[.06] p-7 md:p-10">
                <div className="aspect-[16/10] w-full overflow-hidden rounded-3xl bg-cream p-4">
                  <Picture
                    src={vehicle.image.src}
                    sizes="(min-width: 1024px) 35vw, 100vw"
                    alt={vehicle.image.alt[lang]}
                    fetchPriority="high"
                    decoding="async"
                    width={800}
                    height={489}
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Trayectos ---------------------------------------------------------- */}
        <section id="trayectos" aria-labelledby="trayectos-title" className="mx-auto max-w-7xl scroll-mt-24 px-5 pt-16 lg:px-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-accent">{es ? 'Trayectos' : 'Routes'}</p>
          <h2 id="trayectos-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {es ? <>Los traslados <em className="font-serif font-normal">más pedidos</em></> : <>Our <em className="font-serif font-normal">most requested</em> transfers</>}
          </h2>
          <p className="mt-3 max-w-2xl leading-relaxed text-muted">
            {es
              ? `Salida desde el ${AIRPORT_NAME.ES}. Precio por vehículo para 1 a ${TRANSFER_MAX_PEOPLE} personas; también hacemos el trayecto de vuelta al aeropuerto.`
              : `Departing from ${AIRPORT_NAME.EN}. Price per vehicle for 1 to ${TRANSFER_MAX_PEOPLE} people; we also do the trip back to the airport.`}
          </p>

          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {transferRoutes.map((route) => (
              <li key={route.id} id={route.id} className="flex scroll-mt-28 flex-col rounded-3xl border border-line bg-surface p-5 shadow-card">
                <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-faint">
                  <Plane size={13} aria-hidden="true" /> {es ? 'Aeropuerto' : 'Airport'} <ArrowRight size={12} aria-hidden="true" />
                </p>
                <h3 className="mt-1.5 text-xl font-semibold leading-snug">{route.destination[lang]}</h3>
                <p className="text-sm text-muted">{route.area[lang]}</p>
                <ul className="mb-5 mt-4 grid gap-1.5 text-sm text-muted">
                  <li className="flex items-center gap-2"><Clock size={15} className="text-accent" aria-hidden="true" />{route.driveTime[lang]} {es ? 'de viaje (aprox.)' : 'drive (approx.)'}</li>
                  <li className="flex items-center gap-2"><Users size={15} className="text-accent" aria-hidden="true" />{es ? `Privado · hasta ${TRANSFER_MAX_PEOPLE} personas` : `Private · up to ${TRANSFER_MAX_PEOPLE} people`}</li>
                  <li className="flex items-center gap-2"><Hourglass size={15} className="text-accent" aria-hidden="true" />{es ? 'Espera sin costo si el vuelo se retrasa' : 'Free waiting if the flight is late'}</li>
                </ul>
                <div className="mt-auto flex flex-wrap items-end justify-between gap-3 border-t border-line-soft pt-4">
                  {route.priceUsd === null ? (
                    <p>
                      <strong className="block text-lg font-bold">{es ? 'Precio a consultar' : 'Price on request'}</strong>
                      <span className="text-xs text-muted">{es ? 'por vehículo' : 'per vehicle'}</span>
                    </p>
                  ) : (
                    <p className="flex items-baseline gap-1">
                      <span className="text-xs text-muted">{es ? 'Desde' : 'From'}</span>
                      <strong className="text-2xl font-extrabold">${route.priceUsd}</strong>
                      <span className="text-xs text-muted">{es ? '/ vehículo' : '/ vehicle'}</span>
                    </p>
                  )}
                  <a
                    href={quoteUrl(route, lang)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2.5 text-xs font-bold text-white transition hover:bg-accent-dark"
                  >
                    <MessageCircle size={14} aria-hidden="true" />
                    {es ? 'Cotizar' : 'Get a quote'}
                  </a>
                </div>
              </li>
            ))}
            <li className="flex flex-col justify-between rounded-3xl border border-dashed border-line-strong bg-surface-mint p-5">
              <div>
                <h3 className="text-xl font-semibold">{es ? '¿Otro destino?' : 'Another destination?'}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {es
                    ? 'Llevamos a cualquier punto del país. Cuéntanos a dónde vas y te cotizamos el trayecto.'
                    : 'We drive anywhere in the country. Tell us where you are going and we will quote the route.'}
                </p>
              </div>
              <div className="mt-5">
                <QuoteActions service={SERVICE_NAME[lang]} details={transferQuoteDetails(null, lang)} lang={lang} source="traslados" />
              </div>
            </li>
          </ul>
        </section>

        {/* Por qué con nosotros ------------------------------------------------ */}
        <section aria-labelledby="por-que-title" className="mx-auto max-w-7xl px-5 pt-16 lg:px-8">
          <h2 id="por-que-title" className="text-3xl font-semibold tracking-tight md:text-4xl">
            {es ? <>Por qué viajar <em className="font-serif font-normal">con nosotros</em></> : <>Why ride <em className="font-serif font-normal">with us</em></>}
          </h2>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {why.map(({ icon: Icon, title, text }) => (
              <li key={title} className="rounded-3xl bg-white p-6 shadow-card">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-surface-mint text-brand">
                  <Icon size={20} aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Cómo funciona y condiciones ----------------------------------------- */}
        <section className="mx-auto grid max-w-7xl gap-6 px-5 pt-16 lg:grid-cols-2 lg:px-8">
          <div className="rounded-3xl border border-line bg-surface p-6 lg:p-8">
            <h2 className="text-2xl font-semibold">{es ? 'Cómo funciona' : 'How it works'}</h2>
            <ol className="mt-5 grid gap-4">
              {steps.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-sm leading-relaxed text-muted">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-accent text-xs font-bold text-white">{index + 1}</span>
                  <span className="pt-1">{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="rounded-3xl bg-surface-mint p-6 lg:p-8">
            <h2 className="text-2xl font-semibold">{es ? 'Condiciones' : 'Conditions'}</h2>
            <ul className="mt-5 grid gap-4 text-sm leading-relaxed text-muted">
              <li>
                <strong className="block text-brand">{es ? 'Cancelación gratis' : 'Free cancellation'}</strong>
                {es
                  ? `Sin costo si cancelas al menos ${TRANSFER_FREE_CANCELLATION_HOURS} horas antes del traslado.`
                  : `No charge if you cancel at least ${TRANSFER_FREE_CANCELLATION_HOURS} hours before the transfer.`}
              </li>
              <li>
                <strong className="block text-brand">{es ? 'Vuelos retrasados' : 'Delayed flights'}</strong>
                {es ? 'El conductor te espera sin cargo extra aunque tu vuelo llegue tarde.' : 'The driver waits for you at no extra charge even if your flight arrives late.'}
              </li>
              <li>
                <strong className="block text-brand">{es ? 'Servicio 24/7' : '24/7 service'}</strong>
                {es ? 'Recogidas y entregas a cualquier hora del día o de la noche.' : 'Pickups and drop-offs at any time of day or night.'}
              </li>
            </ul>
          </div>
        </section>

        {/* Preguntas frecuentes -------------------------------------------------- */}
        <section aria-labelledby="faq-title" className="mx-auto max-w-3xl px-5 pt-16 lg:px-8">
          <h2 id="faq-title" className="text-center text-3xl font-semibold tracking-tight md:text-4xl">
            {es ? 'Preguntas frecuentes' : 'Frequently asked questions'}
          </h2>
          <div className="mt-8 divide-y divide-line rounded-3xl border border-line bg-surface">
            {faq.map(({ q, a }) => (
              <details key={q} className="group p-5 [&_summary::-webkit-details-marker]:hidden">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {q}
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-surface-mint text-lg leading-none transition group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-muted">{a}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Cierre ------------------------------------------------------------------ */}
        <section className="mx-auto max-w-7xl px-5 pb-20 pt-16 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-brand p-7 text-white md:flex-row md:items-center md:p-10">
            <div>
              <h2 className="text-2xl font-semibold md:text-3xl">
                {es ? '¿Ya tienes tu vuelo?' : 'Already booked your flight?'}
              </h2>
              <p className="mt-2 max-w-xl text-white/75">
                {es
                  ? 'Escríbenos y deja tu traslado listo antes de aterrizar. Y si quieres moverte por el país durante tu viaje, mira Personal Driver.'
                  : 'Write to us and have your transfer ready before you land. And if you want to get around the country during your trip, see Personal Driver.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <a
                href={quoteUrl(null, lang)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent-dark"
              >
                <MessageCircle size={16} aria-hidden="true" />
                {es ? 'Cotizar por WhatsApp' : 'Quote on WhatsApp'}
              </a>
              <Link
                href="/servicios/personal-driver"
                className="inline-flex items-center gap-2 rounded-full bg-white/10 px-6 py-3.5 text-sm font-bold text-white ring-1 ring-white/20 transition hover:bg-white/20"
              >
                Personal Driver <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
