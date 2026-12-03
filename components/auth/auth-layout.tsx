'use client'

import Link from '@/components/i18n/link'
import { ArrowLeft, Heart, QrCode, Sparkles } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Locale } from '@/lib/data'
import { LogoMark } from '@/components/brand/logo-mark'
import { LanguageSwitch } from '@/components/i18n/language-switch'
import { useLanguage } from '@/components/i18n/language-provider'
import { Picture } from '@/components/ui/picture'
import { WELCOME_BENEFIT_PERCENTAGE } from '@/lib/benefits'

/**
 * Marco de las pantallas de acceso y registro.
 *
 * Antes eran una tarjeta blanca sola en medio de un fondo liso: sin
 * cabecera, sin pie y sin ninguna forma de volver al sitio que no fuera el
 * botón «atrás» del navegador. Tampoco decían para qué sirve la cuenta, así
 * que pedían esfuerzo sin ofrecer nada a cambio.
 *
 * Ahora es una pantalla partida, como la de las plataformas de viaje: a la
 * izquierda la casa —la foto del Cerro Verde que ya abre la portada, el
 * verde de marca encima y el isotipo en grande— y a la derecha el
 * formulario. Las tres razones para tener cuenta se dicen en la mitad de
 * marca, no en la del formulario, para no alargar lo que hay que rellenar.
 *
 * En el celular la mitad de marca se convierte en una banda corta arriba:
 * la foto sigue ahí, pero el formulario queda a la vista sin desplazarse.
 */
export function AuthShell({ children, locale }: { children: ReactNode; locale?: Locale }) {
  const { lang: contextLang } = useLanguage()
  /*
    El idioma puede venir del servidor, leído de la cookie. Estas páginas
    se sirven en vivo y no viven en los dos árboles de URL, así que sin ese
    dato el servidor dibujaría en inglés y el navegador lo corregiría a
    español al montar: un parpadeo, y un aviso de hidratación de React.
  */
  const lang = locale ?? contextLang
  const es = lang === 'ES'

  const reasons = [
    {
      icon: Sparkles,
      title: es ? `${WELCOME_BENEFIT_PERCENTAGE} % en tu primera experiencia` : `${WELCOME_BENEFIT_PERCENTAGE}% off your first experience`,
      body: es
        ? 'Se aplica solo al crear la cuenta y dura un año.'
        : 'Applied when you create the account, valid for a year.',
    },
    {
      icon: QrCode,
      title: es ? 'Tus reservas y tus entradas' : 'Your bookings and tickets',
      body: es
        ? 'Las fechas, el punto de recogida y el QR de cada viajero, siempre a mano.'
        : 'Dates, pickup point and each traveller’s QR code, always at hand.',
    },
    {
      icon: Heart,
      title: es ? 'Lo que vas guardando' : 'Everything you save',
      body: es
        ? 'Las experiencias que te gustaron, esperándote en el mismo sitio.'
        : 'The experiences you liked, waiting for you in one place.',
    },
  ]

  return (
    <main className="min-h-screen bg-cream text-brand lg:grid lg:min-h-screen lg:grid-cols-[1.05fr_1fr]">
      {/* Mitad de marca ------------------------------------------------ */}
      <section className="relative overflow-hidden bg-brand text-white">
        <Picture
          src="/img/hero/cerro-verde-izalco-1920.jpg"
          srcSet="/img/hero/cerro-verde-izalco-960.jpg 960w, /img/hero/cerro-verde-izalco-1920.jpg 1920w"
          sizes="(min-width: 1024px) 52vw, 100vw"
          width={1920}
          height={1080}
          loading="lazy"
          decoding="async"
          alt={es ? 'Cerro Verde y el volcán de Izalco, El Salvador' : 'Cerro Verde and Izalco volcano, El Salvador'}
          className="absolute inset-0 h-full w-full object-cover object-[70%_50%]"
        />
        {/*
          El velo. En vertical (celular) cierra hacia abajo, que es por donde
          sigue el formulario; en horizontal (escritorio) oscurece hacia la
          izquierda, que es donde se lee el texto.
        */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,43,48,.90)_0%,rgba(10,43,48,.62)_55%,rgba(10,43,48,.94)_100%)] lg:bg-[linear-gradient(100deg,rgba(10,43,48,.93)_0%,rgba(10,43,48,.78)_55%,rgba(10,43,48,.45)_100%)]"
        />

        <div className="relative flex min-h-full flex-col justify-between gap-10 px-6 py-7 sm:px-10 lg:px-14 lg:py-12">
          <div className="flex items-center justify-between gap-4">
            <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label={es ? 'Experiences in El Salvador · Inicio' : 'Experiences in El Salvador · Home'}>
              <LogoMark tone="onDark" className="h-9 w-auto shrink-0" />
              {/* Dos líneas en pantallas estrechas: con el selector de idioma
                  al lado, en una sola el nombre se cortaba a media palabra. */}
              <span className="min-w-0 text-sm font-bold leading-tight tracking-tight sm:text-base">
                <span className="block sm:inline">Experiences in</span>{' '}
                <span className="block text-gold sm:inline">El Salvador</span>
              </span>
            </Link>
            <LanguageSwitch />
          </div>

          <div className="max-w-md">
            <p className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.22em] text-gold-soft">
              <span className="h-px w-7 bg-gold-soft" />
              {es ? 'Tu cuenta' : 'Your account'}
            </p>
            <p className="text-3xl font-semibold leading-[1.06] tracking-[-.03em] lg:text-[2.75rem]">
              {es ? (
                <>Tu próximo amanecer <em className="font-serif font-normal text-gold-deep">ya tiene sitio.</em></>
              ) : (
                <>Your next sunrise <em className="font-serif font-normal text-gold-deep">already has a place.</em></>
              )}
            </p>

            <ul className="mt-8 grid gap-5 max-lg:hidden">
              {reasons.map(({ icon: Icon, title, body }) => (
                <li key={title} className="flex gap-3.5">
                  <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/12 text-gold ring-1 ring-white/15">
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold">{title}</span>
                    <span className="mt-0.5 block text-sm leading-relaxed text-white/70">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <Link
            href="/"
            className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-white/75 transition hover:text-white max-lg:hidden"
          >
            <ArrowLeft size={16} />
            {es ? 'Volver al sitio' : 'Back to the site'}
          </Link>
        </div>
      </section>

      {/* Mitad del formulario ----------------------------------------- */}
      <section className="flex items-center justify-center px-5 py-12 sm:px-8 lg:py-14">
        <div className="w-full max-w-md">
          {/* En el celular la vuelta al sitio va aquí: arriba manda la foto. */}
          <Link
            href="/"
            className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-muted transition hover:text-brand lg:hidden"
          >
            <ArrowLeft size={16} />
            {es ? 'Volver al sitio' : 'Back to the site'}
          </Link>
          {children}

          {/* Las mismas tres razones, en corto: en el celular la mitad de
              marca es solo una banda y no cabe la lista completa. */}
          <ul className="mt-8 grid gap-3 lg:hidden">
            {reasons.map(({ icon: Icon, title }) => (
              <li key={title} className="flex items-center gap-3 text-sm font-semibold text-brand">
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-mint text-accent">
                  <Icon size={15} aria-hidden="true" />
                </span>
                {title}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
