import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { experienceName, type Locale } from '@/lib/data'
import { getCatalogData } from '@/lib/catalog/source'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { availablePaymentMethods } from '@/lib/payments/config'
import { getSiteUrl } from '@/lib/site'
import { ExperienceDetail } from '@/components/experience/experience-detail'

/**
 * Ficha de una experiencia, compartida por los dos árboles de idioma.
 *
 * `app/experiences/[id]` la sirve en inglés y `app/es/experiences/[id]` en
 * español: misma página, metadatos y datos estructurados en el idioma que
 * toca, y cada una declarando a la otra como alternativa (hreflang).
 */

export async function experienceParams() {
  const { experiences } = await getCatalogData()
  return experiences.map((experience) => ({ id: experience.id }))
}

export async function experienceMetadata(id: string, locale: Locale): Promise<Metadata> {
  const { experiences } = await getCatalogData()
  const experience = experiences.find((item) => item.id === id)
  if (!experience) return {}

  const title = experienceName(experience, locale)
  const description = experience.description[locale]
  return {
    title,
    description,
    alternates: localeAlternates(`/experiences/${experience.id}`, locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title: `${title} · ${experience.destination}`,
      description,
      images: [{ url: experience.image, alt: experience.imageAlt[locale] }],
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export async function ExperienceRoute({ id, locale }: { id: string; locale: Locale }) {
  const { experiences, catalog, details } = await getCatalogData()
  const experience = experiences.find((item) => item.id === id)
  if (!experience) notFound()
  // Retirada del catálogo: su enlace antiguo (Google, WhatsApp) lleva al tour que la sustituye.
  if (experience.hidden) {
    if (experience.replacedBy) permanentRedirect(withLocale(`/experiences/${experience.replacedBy}`, locale))
    notFound()
  }

  const site = getSiteUrl()
  const image = experience.image.startsWith('http') ? experience.image : `${site}${experience.image}`
  const path = withLocale(`/experiences/${experience.id}`, locale)

  // Datos estructurados (schema.org). Sin aggregateRating: las
  // valoraciones del catálogo no salen de opiniones verificadas y Google
  // penaliza marcarlas como si lo fueran.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'TouristTrip',
    name: experienceName(experience, locale),
    description: experience.description[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    image,
    touristType: experience.category,
    itinerary: { '@type': 'Place', name: experience.destination, address: { '@type': 'PostalAddress', addressCountry: 'SV' } },
    provider: { '@type': 'Organization', name: 'Experiences in El Salvador', url: site },
    // La oferta solo se marca con un precio publicado: «a consultar» no lleva cifra.
    ...(experience.priceUsd === null
      ? {}
      : {
          offers: {
            '@type': 'Offer',
            price: experience.priceUsd.toFixed(2),
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            url: `${site}${path}`,
          },
        }),
  }

  // Primero las de la misma categoría; si no llegan a tres, se completa con
  // otras del mismo destino y luego con el resto.
  const others = catalog.filter((item) => item.id !== experience.id)
  const related = [
    ...others.filter((item) => item.category === experience.category),
    ...others.filter((item) => item.category !== experience.category && item.destination === experience.destination),
    ...others.filter((item) => item.category !== experience.category && item.destination !== experience.destination),
  ].slice(0, 3)

  // Qué métodos de pago anunciar. Se decide en el build (la página es
  // estática); el checkout vuelve a comprobarlo en cada visita.
  const methods = availablePaymentMethods()
  const payments = { card: methods.wompi.available, paypal: methods.paypal.available }

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify no escapa «<»: se hace a mano para que un texto del
        // catálogo nunca pueda cerrar la etiqueta <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <ExperienceDetail experience={experience} details={details[experience.id] ?? null} related={related} payments={payments} />
    </>
  )
}
