import type { Metadata } from 'next'
import { Suspense } from 'react'
import { CatalogView } from '@/components/catalog/catalog-view'
import { experienceName, type Locale } from '@/lib/data'
import { getCatalogData } from '@/lib/catalog/source'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { getSiteUrl } from '@/lib/site'

/**
 * Catálogo completo en su propia dirección, compartido por los dos árboles
 * de idioma.
 *
 * Existe para tres cosas que la sección de la portada no podía dar: una
 * dirección que compartir («mira estos tours de medio día bajo $40»), una
 * página que indexar con todo el catálogo, y un destino para los anuncios
 * y los enlaces del pie.
 *
 * La canónica es siempre `/experiences` sin parámetros: las combinaciones
 * de filtros son infinitas y no deben competir entre sí en los buscadores.
 */

const TITLE: Record<Locale, string> = {
  EN: 'All experiences in El Salvador',
  ES: 'Todas las experiencias en El Salvador',
}

const DESCRIPTION: Record<Locale, string> = {
  EN: 'Every tour and experience we run in El Salvador: volcanoes, beaches, colonial towns and coffee country. Filter by destination, date, duration and price.',
  ES: 'Todos los tours y experiencias que operamos en El Salvador: volcanes, playas, pueblos coloniales y ruta del café. Filtra por destino, fecha, duración y precio.',
}

export function catalogMetadata(locale: Locale): Metadata {
  return {
    title: TITLE[locale],
    description: DESCRIPTION[locale],
    alternates: localeAlternates('/experiences', locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title: TITLE[locale],
      description: DESCRIPTION[locale],
    },
  }
}

export async function CatalogRoute({ locale }: { locale: Locale }) {
  const site = getSiteUrl()
  const { catalog } = await getCatalogData()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: TITLE[locale],
    description: DESCRIPTION[locale],
    inLanguage: locale === 'ES' ? 'es' : 'en',
    numberOfItems: catalog.length,
    itemListElement: catalog.map((experience, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      url: `${site}${withLocale(`/experiences/${experience.id}`, locale)}`,
      name: experienceName(experience, locale),
    })),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      {/*
        `useSearchParams` obliga a un límite de Suspense para que la página
        se pueda generar estática: el HTML sale del servidor y los filtros
        de la URL se aplican al hidratar.
      */}
      <Suspense>
        <CatalogView />
      </Suspense>
    </>
  )
}
