import type { Metadata } from 'next'
import { GuideRoute, guideMetadata, guideParams } from '@/app/_pages/guide'

/** Guía de viaje en ES. La página está en app/_pages/guide.tsx. */

export const generateStaticParams = guideParams
export const dynamicParams = false

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  return guideMetadata(slug, 'ES')
}

export default async function Page({ params }: Params) {
  const { slug } = await params
  return <GuideRoute slug={slug} />
}
