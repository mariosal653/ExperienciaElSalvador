import type { MetadataRoute } from 'next'
import { getCatalogData } from '@/lib/catalog/source'
import { destinationPages } from '@/lib/destination-details'
import { guides } from '@/lib/guides'
import { ES_PREFIX } from '@/lib/i18n'
import { LEGAL_SLUGS } from '@/lib/legal'
import { services } from '@/lib/services'
import { getSiteUrl } from '@/lib/site'

/**
 * /sitemap.xml — las páginas públicas que conviene indexar. Las privadas
 * (reservas, checkout, cuenta, panel) no aparecen y además llevan noindex.
 *
 * Cada página entra DOS veces, una por idioma, y las dos se declaran
 * mutuamente con `alternates.languages`. Es lo que le dice a Google que
 * `/experiences/x` y `/es/experiences/x` son la misma página en dos
 * idiomas y no contenido duplicado.
 */

type Entry = { path: string; changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency']; priority: number }

function entries(experiences: Awaited<ReturnType<typeof getCatalogData>>['catalog']): Entry[] {
  return [
    { path: '/', changeFrequency: 'weekly', priority: 1 },
    // El catálogo completo con sus filtros: la página a la que apuntan los
    // enlaces de «Explorar» y la que sirve de destino a los anuncios.
    { path: '/experiences', changeFrequency: 'weekly', priority: 0.9 },
    // Los servicios de conductor van con prioridad alta: son la oferta
    // principal del sitio, por delante de destinos y experiencias.
    ...services.map((service) => ({ path: `/servicios/${service.id}`, changeFrequency: 'monthly' as const, priority: 0.9 })),
    { path: '/traslados', changeFrequency: 'monthly', priority: 0.9 },
    ...destinationPages(experiences).map((page) => ({ path: `/destinos/${page.destination.id}`, changeFrequency: 'monthly' as const, priority: 0.8 })),
    ...experiences.map((experience) => ({ path: `/experiences/${experience.id}`, changeFrequency: 'weekly' as const, priority: 0.9 })),
    ...guides.map((guide) => ({ path: `/guias/${guide.slug}`, changeFrequency: 'monthly' as const, priority: 0.7 })),
    { path: '/about', changeFrequency: 'yearly', priority: 0.6 },
    ...LEGAL_SLUGS.map((slug) => ({ path: `/legal/${slug}`, changeFrequency: 'yearly' as const, priority: 0.2 })),
  ]
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const site = getSiteUrl()
  const { catalog } = await getCatalogData()

  return entries(catalog).flatMap(({ path, changeFrequency, priority }) => {
    const en = `${site}${path}`
    const es = `${site}${ES_PREFIX}${path === '/' ? '' : path}`
    const languages = { en, es, 'x-default': en }

    return [
      { url: en, changeFrequency, priority, alternates: { languages } },
      // La española pesa un poco menos: el inglés es la versión por
      // defecto del sitio y la que recibe el x-default.
      { url: es, changeFrequency, priority: Math.max(0.1, priority - 0.1), alternates: { languages } },
    ]
  })
}
