import type { Metadata } from 'next'
import { TransfersView } from '@/components/transfers/transfers-view'
import { getSiteUrl } from '@/lib/site'
import { AIRPORT_NAME, transferRoutes } from '@/lib/transfers'

/**
 * Traslados privados desde el aeropuerto. Página estática: los trayectos
 * viven en lib/transfers.ts.
 */

const DESCRIPTION =
  'Private airport transfers in El Salvador, 24/7: from El Salvador International Airport to El Tunco, El Zonte, San Salvador, Lake Coatepeque and more. Price per vehicle, up to 7 people, free cancellation 24 h before.'

export const metadata: Metadata = {
  title: 'Traslados al aeropuerto',
  description: DESCRIPTION,
  alternates: { canonical: '/traslados' },
  openGraph: {
    type: 'website',
    title: 'Airport transfers · El Salvador',
    description: DESCRIPTION,
    images: [{ url: '/img/servicios/microbus-n400.png', alt: 'Chevrolet N400 minibus' }],
  },
}

export default function TransfersPage() {
  const site = getSiteUrl()

  // Sin `offers`: los trayectos van «a consultar» y marcar un precio que no
  // está en la página sería falsear el dato.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: 'Airport transfers',
    serviceType: 'Private airport transfer',
    description: DESCRIPTION,
    url: `${site}/traslados`,
    provider: { '@type': 'TravelAgency', '@id': `${site}/#organization`, name: 'Experiences in El Salvador', url: site },
    areaServed: { '@type': 'Country', name: 'El Salvador' },
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Airport transfer routes',
      itemListElement: transferRoutes.map((route) => ({
        '@type': 'Offer',
        itemOffered: { '@type': 'Service', name: `${AIRPORT_NAME.EN} → ${route.destination.EN}` },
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
