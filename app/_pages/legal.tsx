import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import type { Locale } from '@/lib/data'
import { localeAlternates } from '@/lib/i18n'
import { LegalPage } from '@/components/legal/legal-page'
import { LEGAL_SLUGS, type LegalSlug } from '@/lib/legal'

/**
 * Términos, política de cancelación y privacidad, enlazados desde el
 * checkout (el cliente las acepta antes de pagar) y desde el pie.
 */

export function legalParams() {
  return LEGAL_SLUGS.map((slug) => ({ slug }))
}

const TITLES: Record<Locale, Record<LegalSlug, string>> = {
  EN: {
    terms: 'Terms and Conditions',
    cancellation: 'Cancellation Policy',
    privacy: 'Privacy Policy',
  },
  ES: {
    terms: 'Términos y condiciones',
    cancellation: 'Política de cancelación',
    privacy: 'Política de privacidad',
  },
}

function isLegal(slug: string): slug is LegalSlug {
  return (LEGAL_SLUGS as readonly string[]).includes(slug)
}

export async function legalMetadata(slug: string, locale: Locale): Promise<Metadata> {
  if (!isLegal(slug)) return {}
  return {
    title: TITLES[locale][slug],
    alternates: localeAlternates(`/legal/${slug}`, locale),
  }
}

export async function LegalRoute({ slug }: { slug: string }) {
  if (!isLegal(slug)) notFound()
  return <LegalPage slug={slug} />
}
