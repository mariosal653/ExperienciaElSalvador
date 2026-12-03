import type { Metadata } from 'next'
import { HomeView } from '@/components/home/home-view'
import { experienceName, type Locale } from '@/lib/data'
import { getCatalogData } from '@/lib/catalog/source'
import { localeAlternates, withLocale } from '@/lib/i18n'
import { getSiteUrl } from '@/lib/site'
import { CONTACT_EMAIL, GOOGLE_PROFILE_URL, SOCIAL_LINKS } from '@/lib/contact'
import { whatsappConfig } from '@/lib/whatsapp'

/**
 * Inicio, compartida por los dos árboles de idioma. Componente de
 * SERVIDOR: aporta la URL canónica, el par hreflang y los datos
 * estructurados; la interfaz interactiva vive en HomeView (cliente), cuyo
 * HTML también se genera en el servidor, así que el catálogo completo
 * llega a los buscadores sin esperar a JavaScript.
 */

const SITE_NAME = 'Experiences in El Salvador'

const TAGLINE: Record<Locale, string> = {
  EN: 'Discover El Salvador your way',
  ES: 'Descubre El Salvador a tu manera',
}

const DESCRIPTION: Record<Locale, string> = {
  EN: 'Find local experiences, tours and unforgettable destinations across El Salvador.',
  ES: 'Tours, experiencias locales y traslados por todo El Salvador, con gente que conoce cada camino.',
}

export function homeMetadata(locale: Locale): Metadata {
  const title = `${SITE_NAME} | ${TAGLINE[locale]}`
  return {
    // `absolute`: el título ya lleva el nombre del sitio, así que no debe
    // pasar por la plantilla «%s | Experiences in El Salvador» del layout.
    title: { absolute: title },
    description: DESCRIPTION[locale],
    alternates: localeAlternates('/', locale),
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title,
      description: DESCRIPTION[locale],
      images: [{ url: '/img/hero/cerro-verde-izalco-1920.jpg', width: 1920, height: 1080, alt: 'Cerro Verde and Izalco volcano, El Salvador' }],
    },
    twitter: { card: 'summary_large_image', title, description: DESCRIPTION[locale] },
  }
}

/**
 * Perfiles externos del negocio. Van en `sameAs` de los datos estructurados:
 * es la señal con la que Google asocia este dominio al perfil que ya existe
 * en Maps y en los resultados locales.
 */
const SAME_AS = [
  GOOGLE_PROFILE_URL,
  ...SOCIAL_LINKS.flatMap((link) => (link.url ? [link.url] : [])),
  ...(process.env.NEXT_PUBLIC_PROFILE_URLS ?? '')
    .split(',')
    .map((url) => url.trim())
    .filter((url) => /^https?:\/\//.test(url)),
]

export async function HomeRoute({ locale }: { locale: Locale }) {
  const site = getSiteUrl()
  const { catalog: experiences } = await getCatalogData()

  // Datos estructurados (schema.org): la agencia y su catálogo. Sin
  // aggregateRating: solo se marcaría con opiniones verificadas.
  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'TravelAgency',
        '@id': `${site}/#organization`,
        name: SITE_NAME,
        url: site,
        image: `${site}/img/hero/cerro-verde-izalco-1920.jpg`,
        logo: `${site}/icon.svg`,
        // El mismo número que el Perfil de Empresa en Google. Coincidir en
        // nombre, teléfono y web es lo que permite a Google entender que el
        // perfil y este sitio son el mismo negocio.
        telephone: whatsappConfig.phone,
        email: CONTACT_EMAIL,
        /*
          Sin calle ni número a propósito: el negocio no tiene local, solo
          área de servicio, y así está declarado también en el Perfil de
          Empresa.
        */
        address: { '@type': 'PostalAddress', addressCountry: 'SV' },
        areaServed: { '@type': 'Country', name: 'El Salvador' },
        currenciesAccepted: 'USD',
        priceRange: '$$',
        sameAs: SAME_AS,
      },
      {
        '@type': 'ItemList',
        name: SITE_NAME,
        itemListElement: experiences.map((experience, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          url: `${site}${withLocale(`/experiences/${experience.id}`, locale)}`,
          name: experienceName(experience, locale),
        })),
      },
    ],
  }

  return (
    <>
      <script
        type="application/ld+json"
        // JSON.stringify no escapa «<»: se hace a mano para que un texto del
        // catálogo nunca pueda cerrar la etiqueta <script>.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\u003c') }}
      />
      <HomeView />
    </>
  )
}
