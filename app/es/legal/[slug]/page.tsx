import type { Metadata } from 'next'
import { LegalRoute, legalMetadata, legalParams } from '@/app/_pages/legal'

/** Página legal en ES. El contenido está en app/_pages/legal.tsx. */

export const generateStaticParams = legalParams
export const dynamicParams = false

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  return legalMetadata(slug, 'ES')
}

export default async function Page({ params }: Params) {
  const { slug } = await params
  return <LegalRoute slug={slug} />
}
