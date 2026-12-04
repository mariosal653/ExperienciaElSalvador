import type { Metadata } from 'next'
import { ServiceRoute, serviceMetadata, serviceParams } from '@/app/_pages/service'

/** Servicio con conductor en ES. La página está en app/_pages/service.tsx. */

export const generateStaticParams = serviceParams
export const dynamicParams = false

type Params = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  return serviceMetadata(slug, 'ES')
}

export default async function Page({ params }: Params) {
  const { slug } = await params
  return <ServiceRoute slug={slug} locale="ES" />
}
