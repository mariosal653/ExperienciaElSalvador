'use client'

import Link from '@/components/i18n/link'
import { Mail, MapPin, MessageCircle } from 'lucide-react'
import { useLanguage } from '@/components/i18n/language-provider'
import { LogoMark } from '@/components/brand/logo-mark'
import { FacebookIcon, InstagramIcon } from '@/components/reviews/platform-icons'
import { CONTACT_EMAIL, GOOGLE_PROFILE_URL, SOCIAL_LINKS } from '@/lib/contact'
import { experienceName } from '@/lib/data'
import { useCatalog } from '@/components/catalog/catalog-provider'
import { guides } from '@/lib/guides'
import { transferRoutes } from '@/lib/transfers'
import { buildWhatsAppUrl, whatsappConfig } from '@/lib/whatsapp'

const SOCIAL_ICONS = { instagram: InstagramIcon, facebook: FacebookIcon } as const

/** Los tours con transporte incluido (los del documento «Tours y precios»): son los que el pie destaca. */

/**
 * Pie común, en el verde de marca y a cuatro columnas (estructura inspirada
 * en el de Tunco Life, que le gustó al cliente):
 *
 *   marca y legales · contacto · tours y traslados · guías de viaje
 *
 * Todo sale de los datos del sitio (catálogo, traslados, guías), así que
 * un tour o una guía nueva aparece aquí sola.
 *
 * El correo va visible y en texto plano a propósito: los buscadores lo leen
 * y debe coincidir con el Perfil de Empresa en Google. No hay dirección
 * física publicada: se enlaza el perfil de Google Maps.
 *
 * «Créditos de fotos» NO va en el pie (lo pidió el cliente). La página sigue
 * existiendo y se enlaza desde Términos: las fotos con licencia Creative
 * Commons exigen citar al autor (ver lib/credits.ts).
 */
export function SiteFooter() {
  const { lang } = useLanguage()
  const es = lang === 'ES'
  // Los tours destacados salen del catálogo vivo: al publicar uno nuevo con
  // transporte incluido aparece aquí sin tocar código.
  const { experiences: catalog } = useCatalog()
  const featuredTours = catalog.filter((item) => item.transportIncluded)

  const legal = [
    // La página de «Quiénes somos» encabeza la columna que ya se llamaba
    // así: el encabezado existía desde el principio y no llevaba a ningún
    // sitio.
    { href: '/about', label: es ? 'Quiénes somos' : 'About us' },
    { href: '/legal/terms', label: es ? 'Términos y condiciones' : 'Terms and conditions' },
    { href: '/legal/cancellation', label: es ? 'Política de cancelación' : 'Cancellation policy' },
    { href: '/legal/privacy', label: es ? 'Política de privacidad' : 'Privacy policy' },
  ]

  const heading = 'font-serif text-xl text-white'
  const link = 'transition hover:text-gold-soft hover:underline underline-offset-4'
  const bullet = 'flex items-start gap-2.5 before:mt-[.55em] before:h-1.5 before:w-1.5 before:shrink-0 before:rounded-full before:bg-gold-soft'

  return (
    <footer className="no-print bg-brand text-sm text-white/80">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:grid-cols-2 lg:grid-cols-[1fr_1.25fr_1.15fr_1fr] lg:gap-12 lg:px-8">
        {/* Marca y legales ------------------------------------------------ */}
        <div>
          <Link href="/" className="flex items-center gap-2.5" aria-label="Experiences in El Salvador · Inicio">
            <LogoMark tone="onDark" className="h-10 w-auto shrink-0" />
            <span className="whitespace-nowrap text-base font-bold leading-tight text-white">
              Experiences in <span className="text-gold">El Salvador</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs leading-relaxed text-white/70">
            {es
              ? 'Tours, traslados y conductor privado por El Salvador, con gente local que conoce cada camino.'
              : 'Tours, transfers and a private driver around El Salvador, with local people who know every road.'}
          </p>
          <h2 className={`${heading} mt-8`}>{es ? 'Sobre nosotros' : 'About us'}</h2>
          <ul className="mt-3 grid gap-2">
            {legal.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={link}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contacto -------------------------------------------------------- */}
        <div>
          <h2 className={heading}>{es ? 'Contáctanos' : 'Contact us'}</h2>
          <ul className="mt-4 grid gap-4">
            <li className="flex items-start gap-3">
              <Mail size={18} className="mt-0.5 shrink-0 text-gold-soft" aria-hidden="true" />
              <a href={`mailto:${CONTACT_EMAIL}`} className={`${link} break-words`}>{CONTACT_EMAIL}</a>
            </li>
            <li className="flex items-start gap-3">
              <MessageCircle size={18} className="mt-0.5 shrink-0 text-gold-soft" aria-hidden="true" />
              <a href={buildWhatsAppUrl({ lang })} target="_blank" rel="noopener noreferrer" className={link}>
                {whatsappConfig.phone} <span className="text-white/50">· WhatsApp</span>
              </a>
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-gold-soft" aria-hidden="true" />
              <span>
                El Salvador
                <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer" className={`${link} mt-0.5 block text-white/60`}>
                  {es ? 'Ver en Google Maps' : 'See on Google Maps'}
                </a>
              </span>
            </li>
          </ul>
          <ul aria-label={es ? 'Redes sociales' : 'Social media'} className="mt-6 flex items-center gap-2">
            {SOCIAL_LINKS.filter((item) => item.url).map((item) => {
              const Icon = SOCIAL_ICONS[item.network]
              return (
                <li key={item.network}>
                  <a
                    href={item.url!}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${item.label}: ${item.handle}`}
                    title={`${item.label} · ${item.handle}`}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/15 transition hover:bg-white/20"
                  >
                    <Icon className="h-[18px] w-[18px]" />
                  </a>
                </li>
              )
            })}
          </ul>
        </div>

        {/* Tours y traslados ------------------------------------------------ */}
        <div>
          <h2 className={heading}>{es ? 'Tours más populares' : 'Most popular tours'}</h2>
          <ul className="mt-3 grid gap-2">
            {featuredTours.map((tour) => (
              <li key={tour.id} className={bullet}>
                <Link href={`/experiences/${tour.id}`} className={link}>{experienceName(tour, lang)}</Link>
              </li>
            ))}
            {/* Puerta al catálogo completo: el pie es donde se busca cuando
                lo de arriba no era lo que se quería. */}
            <li className={bullet}>
              <Link href="/experiences" className={`${link} font-semibold text-white`}>
                {es ? 'Ver todas las experiencias' : 'See all experiences'}
              </Link>
            </li>
          </ul>

          <h2 className={`${heading} mt-8`}>{es ? 'Traslados al aeropuerto' : 'Airport transfers'}</h2>
          <ul className="mt-3 grid gap-2">
            {transferRoutes.slice(0, 5).map((route) => (
              <li key={route.id} className={bullet}>
                <Link href={`/traslados#${route.id}`} className={link}>
                  {route.destination[lang]} <span className="text-white/50">· {es ? 'aeropuerto' : 'airport'}</span>
                </Link>
              </li>
            ))}
            <li className={bullet}>
              <Link href="/servicios/personal-driver" className={link}>Personal Driver</Link>
            </li>
          </ul>
        </div>

        {/* Guías de viaje -------------------------------------------------- */}
        <div>
          <h2 className={heading}>{es ? 'Guías de viaje' : 'Travel guides'}</h2>
          <ul className="mt-3 grid gap-3">
            {guides.map((guide) => (
              <li key={guide.slug}>
                <Link href={`/guias/${guide.slug}`} className={`${link} block leading-snug text-white`}>
                  {guide.title[lang]}
                </Link>
                <span className="mt-0.5 block text-xs text-white/50">{guide.length[lang]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Franja inferior ---------------------------------------------------- */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© 2026 Experiences in El Salvador · {es ? 'Todos los derechos reservados' : 'All rights reserved'}</span>
          <span>{es ? 'Hecho con cariño desde El Salvador' : 'Made with care in El Salvador'}</span>
        </div>
      </div>
    </footer>
  )
}
