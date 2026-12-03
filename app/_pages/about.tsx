import type { Metadata } from 'next'
import { AboutView } from '@/components/about/about-view'
import type { Locale } from '@/lib/data'
import { BUSINESS_NAME, CONTACT_EMAIL, GOOGLE_PROFILE_URL } from '@/lib/contact'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { getSiteUrl } from '@/lib/site'
import { whatsappConfig } from '@/lib/whatsapp'

/**
 * Quiénes somos, en los dos idiomas. Es una página de confianza: la
 * visitan quienes están a punto de pagar y quieren saber a quién. Lleva
 * datos estructurados de tipo AboutPage enlazados con la organización de
 * la portada, para que Google trate las dos como el mismo negocio.
 */

const TITLE: Record<Locale, string> = {
  EN: 'About us',
  ES: 'Quiénes somos',
}

const DESCRIPTION: Record<Locale, string> = {
  EN: `Who is behind ${BUSINESS_NAME}: local drivers and guides running small-group tours, airport transfers and a private driver service across El Salvador.`,
  ES: `Quién está detrás de ${BUSINESS_NAME}: conductores y guías locales que operan tours en grupos pequeños, traslados al aeropuerto y servicio de conductor privado en todo El Salvador.`,
}

export function aboutMetadata(locale: Locale): Metadata {
  return {
    title: TITLE[locale],
    description: DESCRIPTION[locale],
    alternates: localeAlternates('/about', locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title: `${TITLE[locale]} · ${BUSINESS_NAME}`,
      description: DESCRIPTION[locale],
    },
  }
}

export function AboutRoute({ locale }: { locale: Locale }) {
  const site = getSiteUrl()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: TITLE[locale],
    description: DESCRIPTION[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    url: `${site}${withLocale('/about', locale)}`,
    mainEntity: {
      '@type': 'TravelAgency',
      '@id': `${site}/#organization`,
      name: BUSINESS_NAME,
      url: site,
      telephone: whatsappConfig.phone,
      email: CONTACT_EMAIL,
      address: { '@type': 'PostalAddress', addressCountry: 'SV' },
      areaServed: { '@type': 'Country', name: 'El Salvador' },
      sameAs: [GOOGLE_PROFILE_URL],
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <AboutView />
    </>
  )
}
