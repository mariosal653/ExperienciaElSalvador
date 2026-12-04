import type { Metadata } from 'next'
import { ExperienceRoute, experienceMetadata, experienceParams } from '@/app/_pages/experience'

/**
 * Ficha de una experiencia en INGLÉS (dirección canónica, sin prefijo).
 * La versión española vive en app/es/experiences/[id]. La página en sí
 * está en app/_pages/experience.tsx: aquí solo se fija el idioma.
 */

export const generateStaticParams = experienceParams
/*
  `true` desde que el catálogo vive en la base: una experiencia creada en
  el panel después del build se sirve bajo demanda en vez de dar un 404.
*/
export const dynamicParams = true

type Params = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params
  return experienceMetadata(id, 'EN')
}

export default async function Page({ params }: Params) {
  const { id } = await params
  return <ExperienceRoute id={id} locale="EN" />
}
