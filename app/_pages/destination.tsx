import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { experienceName, type Locale } from '@/lib/data'
import { getCatalogData } from '@/lib/catalog/source'
import { destinationPages, getDestinationPage } from '@/lib/destination-details'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { getSiteUrl } from '@/lib/site'
import { DestinationView } from '@/components/destination/destination-view'

/**
 * Página de un destino, compartida por los dos árboles de idioma. Es la
 * que responde a búsquedas como «tours Santa Ana El Salvador» o «qué hacer
 * en Suchitoto», así que cada idioma necesita su propio título.
 */

export async function destinationParams() {
  const { catalog } = await getCatalogData()
  return destinationPages(catalog).map((page) => ({ id: page.destination.id }))
}

const HEADLINE: Record<Locale, (name: string) => string> = {
  EN: (name) => `Things to do in ${name}, El Salvador`,
  ES: (name) => `Qué hacer en ${name}, El Salvador`,
}

export async function destinationMetadata(id: string, locale: Locale): Promise<Metadata> {
  const { catalog } = await getCatalogData()
  const page = getDestinationPage(id, catalog)
  if (!page) return {}

  const count = page.experiences.length
  const title = HEADLINE[locale](page.destination.name)
  const tail =
    locale === 'ES'
      ? `${count} ${count === 1 ? 'experiencia' : 'experiencias'} con guías locales.`
      : `${count} ${count === 1 ? 'experience' : 'experiences'} with local guides.`
  const description = `${page.intro[locale]} ${tail}`

  return {
    title,
    description,
    alternates: localeAlternates(`/destinos/${id}`, locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title,
      description,
      images: [{ url: page.image.src, alt: page.image.alt[locale] }],
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export async function DestinationRoute({ id, locale }: { id: string; locale: Locale }) {
  const { catalog } = await getCatalogData()
  const page = getDestinationPage(id, catalog)
  if (!page) notFound()

  const site = getSiteUrl()
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristDestination',
    name: page.destination.name,
    description: page.intro[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    url: `${site}${withLocale(`/destinos/${id}`, locale)}`,
    image: `${site}${page.image.src}`,
    containedInPlace: { '@type': 'Country', name: 'El Salvador' },
    includesAttraction: page.experiences.map((experience) => ({
      '@type': 'TouristTrip',
      name: experienceName(experience, locale),
      url: `${site}${withLocale(`/experiences/${experience.id}`, locale)}`,
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <DestinationView destinationId={id} />
    </>
  )
}
