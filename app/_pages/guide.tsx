import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Locale } from '@/lib/data'
import { getGuide, guides } from '@/lib/guides'
import { localeAlternates } from '@/lib/i18n'
import { GuideView } from '@/components/guides/guide-view'

/** Guía de inspiración, compartida por los dos árboles de idioma. */

export function guideParams() {
  return guides.map((guide) => ({ slug: guide.slug }))
}

export async function guideMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const guide = getGuide(slug)
  if (!guide) return {}

  const title = guide.title[locale]
  const description = guide.summary[locale]
  return {
    title,
    description,
    alternates: localeAlternates(`/guias/${slug}`, locale),
    openGraph: {
      type: 'article',
      locale: locale === 'ES' ? 'es_SV' : 'en_US',
      title,
      description,
      images: [{ url: guide.image.src, alt: guide.image.alt[locale] }],
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export async function GuideRoute({ slug }: { slug: string }) {
  if (!getGuide(slug)) notFound()
  return <GuideView slug={slug} />
}
