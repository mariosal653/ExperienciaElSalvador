import type { Metadata } from 'next'
import { DestinationRoute, destinationMetadata, destinationParams } from '@/app/_pages/destination'

/** Destino en EN. La página está en app/_pages/destination.tsx. */

export const generateStaticParams = destinationParams
/*
  `true` desde que el catálogo vive en la base: una experiencia creada en
  el panel después del build se sirve bajo demanda en vez de dar un 404.
*/
export const dynamicParams = true

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  return destinationMetadata(id, 'EN')
}

export default async function Page({ params }: Params) {
  const { id } = await params
  return <DestinationRoute id={id} locale="EN" />
}
