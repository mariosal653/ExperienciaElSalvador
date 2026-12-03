import type { Metadata } from 'next'
import type { Locale } from '@/lib/data'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { TransfersView } from '@/components/transfers/transfers-view'
import { getSiteUrl } from '@/lib/site'
import { AIRPORT_NAME, transferRoutes } from '@/lib/transfers'

/** Traslados privados desde el aeropuerto. Los trayectos viven en lib/transfers.ts. */

const TITLE: Record<Locale, string> = {
  EN: 'Airport transfers',
  ES: 'Traslados al aeropuerto',
}

const DESCRIPTION: Record<Locale, string> = {
  EN: 'Private airport transfers in El Salvador, 24/7: from El Salvador International Airport to El Tunco, El Zonte, San Salvador, Lake Coatepeque and more. Price per vehicle, up to 7 people, free cancellation 24 h before.',
  ES: 'Traslados privados desde el aeropuerto de El Salvador, 24/7: al Tunco, El Zonte, San Salvador, Lago de Coatepeque y más. Precio por vehículo, hasta 7 personas, cancelación gratuita 24 h antes.',
}

export function transfersMetadata(locale: Locale): Metadata {
  return {
    title: TITLE[locale],
    description: DESCRIPTION[locale],
    alternates: localeAlternates('/traslados', locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title: `${TITLE[locale]} · El Salvador`,
      description: DESCRIPTION[locale],
      images: [{ url: '/img/servicios/microbus-n400.png', alt: 'Chevrolet N400 minibus' }],
    },
  }
}

export function TransfersRoute({ locale }: { locale: Locale }) {
  const site = getSiteUrl()

  // Sin `offers`: los trayectos van «a consultar» y marcar un precio que no
  // está en la página sería falsear el dato.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: TITLE[locale],
    serviceType: 'Private airport transfer',
    description: DESCRIPTION[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    url: `${site}${withLocale('/traslados', locale)}`,
    provider: { '@type': 'TravelAgency', '@id': `${site}/#organization`, name: 'Experiences in El Salvador', url: site },
    areaServed: { '@type': 'Country', name: 'El Salvador' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Airport transfer routes',
      itemListElement: transferRoutes.map((route) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: `${AIRPORT_NAME[locale]} → ${route.destination[locale]}` },
      })),
    },
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <TransfersView />
    </>
  )
}
