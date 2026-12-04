import { Analytics } from '@vercel/analytics/next'
import { Fraunces, Plus_Jakarta_Sans } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { GoogleAnalytics } from '@/components/analytics/google-analytics'
import { LanguageProvider } from '@/components/i18n/language-provider'
import { SessionBoundary } from '@/components/auth/session-boundary'
import { WhatsAppProvider } from '@/components/whatsapp/whatsapp-provider'
import { WhatsAppWidget } from '@/components/whatsapp/whatsapp-widget'
import { MobileNav } from '@/components/site/mobile-nav'
import { CatalogProvider } from '@/components/catalog/catalog-provider'
import { getCatalogSnapshot } from '@/lib/catalog/source'
import type { Locale } from '@/lib/data'
import { HTML_LANG } from '@/lib/i18n'
import { getSiteUrl } from '@/lib/site'
import '../globals.css'

/**
 * El armazón de la página: <html>, <body> y los proveedores comunes.
 *
 * Vive aquí, y no en un layout, porque el sitio tiene DOS layouts raíz —
 * app/(en)/layout.tsx y app/(es)/layout.tsx— y lo único que cambia entre
 * ellos es el idioma. Solo un layout raíz puede dibujar <html>, y no
 * recibe la ruta, así que no hay forma de que un único layout sepa si está
 * sirviendo inglés o español sin volver dinámica toda la web. Partir el
 * árbol en dos grupos de rutas es lo que permite que cada idioma declare
 * el suyo en el HTML que sale del servidor.
 *
 * Antes `<html lang>` iba fijo en «en» y lo corregía un efecto al hidratar:
 * un lector de pantalla empezaba a leer en inglés una página en español.
 */

const SITE_NAME = 'Experiences in El Salvador'

/**
 * Las dos fuentes del sitio, autoalojadas por next/font: no hay petición a
 * Google en el navegador y no hay salto de maquetación al cargar.
 *
 * Jakarta lleva toda la interfaz. Fraunces solo aparece en los acentos en
 * cursiva de los titulares («a tu manera», «dejan huella»), de ahí que se
 * cargue únicamente en cursiva: es media fuente menos que descargar.
 *
 * `latin-ext` es obligatorio: sin él, las tildes y la ñ del español se
 * quedan sin dibujar y el navegador las saca de otra fuente.
 *
 * Se declaran una sola vez aquí, aunque haya dos layouts raíz: next/font
 * las resuelve por módulo, así que los dos árboles comparten el mismo
 * archivo descargado.
 */
const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin', 'latin-ext'],
  display: 'swap',
  variable: '--font-jakarta',
})

const fraunces = Fraunces({
  subsets: ['latin', 'latin-ext'],
  style: 'italic',
  display: 'swap',
  variable: '--font-fraunces',
  // Fraunces es suave de serie; `SOFT` y `WONK` le dan el aire editorial.
  axes: ['SOFT', 'WONK', 'opsz'],
})

const TAGLINE: Record<Locale, string> = {
  EN: 'Discover El Salvador your way',
  ES: 'Descubre El Salvador a tu manera',
}

const DESCRIPTION: Record<Locale, string> = {
  EN: 'Find local experiences, tours and unforgettable destinations across El Salvador.',
  ES: 'Tours, experiencias locales y traslados por todo El Salvador, con gente que conoce cada camino.',
}

/**
 * Metadatos comunes del árbol, en su idioma. Cada página los completa o los
 * sustituye; la plantilla del título («%s | Experiences in El Salvador») sale
 * de aquí.
 */
export function rootMetadata(locale: Locale): Metadata {
  const title = `${SITE_NAME} | ${TAGLINE[locale]}`
  const description = DESCRIPTION[locale]

  return {
    // Base para las URL absolutas de Open Graph (imágenes de cada experiencia).
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s | ${SITE_NAME}` },
    description,
    applicationName: SITE_NAME,
    generator: 'v0.app',
    openGraph: {
      type: 'website',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      alternateLocale: locale === 'ES' ? ['en_US'] : ['es_SV'],
      siteName: SITE_NAME,
      title,
      description,
    },
    twitter: { card: 'summary_large_image', title, description },
    /*
      Verificación de Google Search Console por etiqueta <meta>.

      Search Console es lo único que hace que Google se entere de que el
      sitio existe: sin eso, un dominio nuevo y sin enlaces entrantes puede
      tardar semanas en ser descubierto, o no serlo nunca. El código de
      verificación se pega en GOOGLE_SITE_VERIFICATION, en las variables de
      entorno de Netlify, y así no hay que tocar el repositorio ni queda un
      identificador de la cuenta escrito en el código.

      Sin la variable no se escribe ninguna etiqueta.
    */
    verification: process.env.GOOGLE_SITE_VERIFICATION
      ? { google: process.env.GOOGLE_SITE_VERIFICATION }
      : undefined,
  }
}

export const rootViewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#173f45',
  userScalable: true,
}

/**
 * El catálogo se lee AQUÍ, una sola vez por petición, y baja a toda la
 * interfaz por contexto (ver components/catalog/catalog-provider.tsx). La
 * lectura está cacheada con la etiqueta «catalog», así que las páginas
 * públicas se siguen generando estáticas y no hay una consulta por visita.
 */
export async function RootShell({ locale, children }: { locale: Locale; children: ReactNode }) {
  const catalog = await getCatalogSnapshot()

  return (
    <html lang={HTML_LANG[locale]} className={`${jakarta.variable} ${fraunces.variable}`}>
      <body className="antialiased">
        {/*
          El widget de WhatsApp se monta una sola vez aquí para que esté en
          todas las páginas. El provider deja que cada página publique lo
          que el visitante está mirando, y así el mensaje llega con contexto.
        */}
        <SessionBoundary>
          <LanguageProvider>
            <CatalogProvider value={catalog}>
              <WhatsAppProvider>
                {children}
                <MobileNav />
                <WhatsAppWidget />
              </WhatsAppProvider>
            </CatalogProvider>
          </LanguageProvider>
        </SessionBoundary>
        {/*
          Vercel Analytics solo existe en Vercel. En Netlify su script pediría
          /_vercel/insights y fallaría en cada visita.
        */}
        {process.env.NODE_ENV === 'production' && process.env.VERCEL === '1' && <Analytics />}
        {/* GA4: solo se carga si NEXT_PUBLIC_GA_ID está definida (Netlify). */}
        <GoogleAnalytics />
      </body>
    </html>
  )
}
