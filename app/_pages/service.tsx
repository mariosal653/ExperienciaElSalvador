import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Locale } from '@/lib/data'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { getService, services, vehicle } from '@/lib/services'
import { getSiteUrl } from '@/lib/site'
import { ServiceDetail } from '@/components/services/service-detail'

/**
 * Servicio de transporte con conductor, compartido por los dos árboles de
 * idioma. Es la página que se manda por WhatsApp cuando alguien pregunta
 * «¿cuánto cuesta un conductor?», así que lleva sus propios metadatos y
 * datos estructurados en cada idioma.
 */

export function serviceParams() {
  return services.map((service) => ({ slug: service.id }))
}

export async function serviceMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const service = getService(slug)
  if (!service) return {}

  const description = service.description[locale]
  return {
    title: service.name,
    description,
    alternates: localeAlternates(`/servicios/${service.id}`, locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title: `${service.name} · El Salvador`,
      description,
      images: [{ url: vehicle.image.src, alt: vehicle.image.alt[locale] }],
    },
    twitter: { card: 'summary_large_image', title: service.name, description },
  }
}

export async function ServiceRoute({ slug, locale }: { slug: string; locale: Locale }) {
  const service = getService(slug)
  if (!service) notFound()

  const site = getSiteUrl()
  const url = `${site}${withLocale(`/servicios/${service.id}`, locale)}`

  // La oferta solo se marca cuando hay una cifra publicada: marcar un
  // precio que no está en la página sería falsear el dato.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: service.name,
    serviceType: service.tagline[locale],
    description: service.description[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    url,
    provider: { '@type': 'TravelAgency', '@id': `${site}/#organization`, name: 'Experiences in El Salvador', url: site },
    areaServed: { '@type': 'Country', name: 'El Salvador' },
    ...(service.priceFromUsd === null
      ? {}
      : {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            priceSpecification: {
              '@type': 'UnitPriceSpecification',
              price: service.priceFromUsd.toFixed(2),
              priceCurrency: 'USD',
              // Unidad UN/CEFACT: HUR es hora.
              unitCode: service.priceUnitCode,
            },
            url,
          },
        }),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <ServiceDetail service={service} />
    </>
  )
}
