'use client'

import Link from '@/components/i18n/link'
import { ArrowRight, CalendarCheck, Car, Languages, MapPin, MessageCircle, ShieldCheck, Users } from 'lucide-react'
import { LogoMark } from '@/components/brand/logo-mark'
import { Picture } from '@/components/ui/picture'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { useLanguage } from '@/components/i18n/language-provider'
import { useWhatsAppLead } from '@/components/whatsapp/whatsapp-provider'
import { BUSINESS_NAME, CONTACT_EMAIL, GOOGLE_PROFILE_URL } from '@/lib/contact'
import { useCatalog } from '@/components/catalog/catalog-provider'
import { FREE_CANCELLATION_HOURS } from '@/lib/experience-details'
import { vehicle } from '@/lib/services'
import { buildWhatsAppUrl, whatsappConfig } from '@/lib/whatsapp'

/**
 * Quiénes somos.
 *
 * El sitio pedía tarjeta a desconocidos para madrugar a un volcán y no
 * decía en ninguna parte quién estaba al otro lado: el pie tenía el
 * encabezado «Sobre nosotros» sin nada detrás. Esta página es la respuesta,
 * y se queda SOLO en lo que el negocio puede sostener: cómo se trabaja, con
 * qué vehículo, en qué idiomas, qué pasa si se cancela y cómo se paga.
 *
 * Visualmente es la misma casa: verde de marca y crema, acentos dorados en
 * cursiva serif, terracota para las acciones. El isotipo aparece en grande
 * una sola vez, en el héroe, que es el único sitio donde la marca puede
 * presentarse sin competir con nada.
 */
export function AboutView() {
  const { lang } = useLanguage()
  const { lead } = useWhatsAppLead()
  const es = lang === 'ES'
  const t = (spanish: string, english: string) => (es ? spanish : english)

  // Las cifras salen del catálogo vivo, no de un número escrito a mano:
  // al publicar un tour nuevo, esta página se actualiza sola.
  const { experiences: catalog, destinations: destinationList } = useCatalog()
  const destinations = destinationList.length
  const experiences = catalog.length

  const figures = [
    { icon: MapPin, value: String(destinations), label: t('destinos', 'destinations') },
    { icon: CalendarCheck, value: String(experiences), label: t('experiencias', 'experiences') },
    { icon: Users, value: `≤ ${vehicle.seats}`, label: t('por salida', 'per departure') },
    { icon: Languages, value: '2', label: t('idiomas', 'languages') },
  ]

  const promises = [
    {
      icon: ShieldCheck,
      title: t(`Cancelación gratis ${FREE_CANCELLATION_HOURS} h antes`, `Free cancellation ${FREE_CANCELLATION_HOURS} h before`),
      body: t(
        'En los tours que se reservan en línea. Si cancelamos nosotros por clima o seguridad, eliges otra fecha o te devolvemos todo.',
        'On the tours you book online. If we cancel for weather or safety, you pick another date or get a full refund.',
      ),
    },
    {
      icon: Users,
      title: t('Grupos de verdad pequeños', 'Genuinely small groups'),
      body: t(
        `Nunca más de ${vehicle.seats} personas por salida. Se puede parar donde vale la pena y nadie se queda atrás.`,
        `Never more than ${vehicle.seats} people per departure. We can stop where it is worth stopping and nobody is left behind.`,
      ),
    },
    {
      icon: Car,
      title: t('Conducimos nosotros', 'We drive ourselves'),
      body: t(
        'No revendemos el tour de otro. Organizamos la salida, manejamos el vehículo y acompañamos el día entero.',
        'We do not resell somebody else’s tour. We organise the departure, drive the vehicle and stay for the whole day.',
      ),
    },
    {
      icon: MessageCircle,
      title: t('Una persona al otro lado', 'A real person on the other side'),
      body: t(
        'Antes, durante y después del viaje se responde por WhatsApp, en español o en inglés.',
        'Before, during and after the trip we answer on WhatsApp, in Spanish or English.',
      ),
    },
  ]

  const steps = [
    {
      number: '01',
      title: t('Nos escribes o reservas', 'You book or write to us'),
      body: t(
        'Los tours con fecha y precio cerrados se reservan aquí mismo, con tarjeta. El resto se cotiza por WhatsApp o correo el mismo día.',
        'Tours with a fixed date and price are booked right here, by card. The rest we quote on WhatsApp or by email the same day.',
      ),
    },
    {
      number: '02',
      title: t('Confirmamos los detalles', 'We confirm the details'),
      body: t(
        'Hora y punto exacto de recogida, qué llevar y cuánto se camina. Si el clima cambia el plan, lo decimos antes de salir.',
        'Time and exact pickup point, what to bring and how much walking there is. If the weather changes the plan, we say so before setting off.',
      ),
    },
    {
      number: '03',
      title: t('Te llevamos', 'We take you there'),
      body: t(
        'Transporte, entradas y guía según lo acordado. Al terminar, de vuelta donde empezó el día.',
        'Transport, entry fees and guide as agreed. At the end, back to where the day started.',
      ),
    },
  ]

  return (
    <main className="min-h-screen bg-cream text-brand">
      {/* Flotante: el héroe es verde macizo y llega hasta arriba. Ver SiteHeader. */}
      <SiteHeader floating />

      {/* Héroe -------------------------------------------------------- */}
      <section className="relative overflow-hidden bg-brand text-white">
        {/* Dos luces muy tenues: dan profundidad sin meter otra foto que
            compita con el isotipo. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(60rem_30rem_at_15%_-10%,rgba(244,196,94,.16),transparent_60%),radial-gradient(45rem_28rem_at_95%_110%,rgba(37,169,159,.18),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-7xl px-5 pb-20 pt-24 lg:px-8">
          <LogoMark tone="onDark" className="h-16 w-auto" />
          <p className="mb-3 mt-7 flex items-center gap-2 text-sm font-semibold uppercase tracking-[.22em] text-gold-soft">
            <span className="h-px w-8 bg-gold-soft" />
            {t('Quiénes somos', 'Who we are')}
          </p>
          <h1 className="max-w-3xl text-4xl font-semibold leading-[1.02] tracking-[-.03em] md:text-6xl">
            {es ? (
              <>Somos los que <em className="font-serif font-normal text-gold-deep">conocen el camino.</em></>
            ) : (
              <>We are the ones who <em className="font-serif font-normal text-gold-deep">know the road.</em></>
            )}
          </h1>
          <div className="mt-7 grid max-w-3xl gap-4 text-base leading-relaxed text-white/85 md:text-lg">
            <p>
              {t(
                `${BUSINESS_NAME} nació de una idea sencilla: que quien visita el país lo vea con alguien que vive aquí. No somos un intermediario que revende excursiones; organizamos cada salida, manejamos el vehículo y acompañamos el día completo.`,
                `${BUSINESS_NAME} started from a simple idea: that whoever visits the country should see it with someone who lives here. We are not a middleman reselling tours; we organise every departure, drive the vehicle and stay for the whole day.`,
              )}
            </p>
            <p>
              {t(
                'Trabajamos con grupos pequeños porque así se puede parar donde vale la pena, cambiar el plan si el clima lo pide y platicar con la gente de cada pueblo sin prisa.',
                'We work with small groups because that is what lets us stop where it is worth stopping, change the plan when the weather asks for it, and talk to people in each town without rushing.',
              )}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Link
              href="/experiences"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent-dark"
            >
              {t('Ver las experiencias', 'See the experiences')}
              <ArrowRight size={17} />
            </Link>
            <a
              href={buildWhatsAppUrl({ ...lead, lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              <MessageCircle size={17} />
              {t('Escribirnos por WhatsApp', 'Message us on WhatsApp')}
            </a>
          </div>
        </div>
      </section>

      {/* Cifras ------------------------------------------------------- */}
      <section className="border-b border-line bg-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-px bg-line px-0 md:grid-cols-4">
          {figures.map(({ icon: Icon, value, label }) => (
            <li key={label} className="flex items-center gap-4 bg-white px-5 py-7 lg:px-8">
              <Icon size={22} className="shrink-0 text-accent" aria-hidden="true" />
              <span>
                <span className="block text-2xl font-semibold tracking-tight">{value}</span>
                <span className="block text-sm text-muted">{label}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Lo que prometemos -------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-accent">
          {t('Lo que prometemos', 'What we promise')}
        </p>
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
          {es ? (
            <>Cuatro cosas, y las <em className="font-serif font-normal">cumplimos.</em></>
          ) : (
            <>Four things, and we <em className="font-serif font-normal">keep them.</em></>
          )}
        </h2>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {promises.map(({ icon: Icon, title, body }) => (
            <li key={title} className="rounded-2xl bg-white p-6 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-surface-mint text-brand">
                <Icon size={20} aria-hidden="true" />
              </span>
              <h3 className="mt-5 font-semibold leading-snug">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* El vehículo --------------------------------------------------- */}
      <section className="bg-surface-mint py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-2 lg:px-8">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-accent">
              {t('Con qué viajamos', 'What we travel in')}
            </p>
            <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">
              {vehicle.kind[lang]} {vehicle.model}
            </h2>
            <p className="mt-5 max-w-md leading-relaxed text-muted">
              {t(
                'Un solo vehículo, el nuestro, con conductor local. Nada de subcontratar la salida a quien pase por ahí ese día.',
                'One vehicle, ours, with a local driver. No subcontracting the departure to whoever happens to be free that day.',
              )}
            </p>
            <ul className="mt-7 grid gap-2.5 sm:grid-cols-2">
              {vehicle.features[lang].map((feature) => (
                <li key={feature} className="flex items-center gap-2.5 text-sm font-semibold">
                  <ShieldCheck size={16} className="shrink-0 text-success" aria-hidden="true" />
                  {feature}
                </li>
              ))}
            </ul>
            <Link
              href="/servicios/personal-driver"
              className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-accent-deep underline underline-offset-4"
            >
              {t('Cómo funciona el Personal Driver', 'How the Personal Driver works')}
              <ArrowRight size={15} />
            </Link>
          </div>
          <Picture
            src={vehicle.image.src}
            sizes="(min-width: 1024px) 50vw, 100vw"
            width={800}
            height={600}
            loading="lazy"
            decoding="async"
            alt={vehicle.image.alt[lang]}
            className="w-full rounded-[2rem] bg-white object-contain p-6 shadow-card"
          />
        </div>
      </section>

      {/* Cómo trabajamos ---------------------------------------------- */}
      <section className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <p className="mb-2 text-sm font-bold uppercase tracking-[.18em] text-accent">
          {t('Cómo trabajamos', 'How we work')}
        </p>
        <h2 className="max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
          {es ? (
            <>Sin letra <em className="font-serif font-normal">pequeña.</em></>
          ) : (
            <>No small <em className="font-serif font-normal">print.</em></>
          )}
        </h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {steps.map(({ number, title, body }) => (
            <li key={number} className="rounded-2xl bg-white p-6 shadow-card">
              <span className="text-4xl font-light text-gold-ink">{number}</span>
              <h3 className="mt-7 font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{body}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-muted">
          {t(
            'Los pagos con tarjeta se hacen en la página segura de la pasarela: no vemos ni guardamos los datos de tu tarjeta. Las condiciones completas están en ',
            'Card payments happen on the gateway’s secure page: we never see or store your card details. The full conditions are in ',
          )}
          <Link href="/legal/terms" className="font-semibold text-accent-deep underline underline-offset-4">
            {t('los términos', 'the terms')}
          </Link>
          {t(' y en ', ' and the ')}
          <Link href="/legal/cancellation" className="font-semibold text-accent-deep underline underline-offset-4">
            {t('la política de cancelación', 'cancellation policy')}
          </Link>
          .
        </p>
      </section>

      {/* Contacto ------------------------------------------------------ */}
      <section className="mx-auto max-w-7xl px-5 pb-24 lg:px-8">
        <div className="on-dark rounded-[2rem] bg-brand p-8 text-white md:p-12">
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight md:text-4xl">
            {es ? (
              <>¿Hablamos del <em className="font-serif font-normal text-gold-deep">viaje?</em></>
            ) : (
              <>Shall we talk about <em className="font-serif font-normal text-gold-deep">your trip?</em></>
            )}
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-white/75">
            {t(
              'Cuéntanos qué días estás en el país y qué te gustaría ver. Armamos la ruta contigo.',
              'Tell us which days you are in the country and what you would like to see. We will put the route together with you.',
            )}
          </p>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <a
              href={buildWhatsAppUrl({ ...lead, lang })}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-gold-soft">WhatsApp</span>
              <span className="mt-1 block font-semibold">{whatsappConfig.phone}</span>
            </a>
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-gold-soft">
                {t('Correo', 'Email')}
              </span>
              <span className="mt-1 block break-words font-semibold">{CONTACT_EMAIL}</span>
            </a>
            <a
              href={GOOGLE_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-white/10 p-5 ring-1 ring-white/15 transition hover:bg-white/20"
            >
              <span className="block text-xs font-bold uppercase tracking-wider text-gold-soft">
                {t('Perfil en Google', 'Google profile')}
              </span>
              <span className="mt-1 block font-semibold">{t('Ver opiniones', 'See reviews')}</span>
            </a>
          </div>
        </div>
      </section>

      <SiteFooter />
    </main>
  )
}
