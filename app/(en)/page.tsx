import type { Metadata } from 'next'
import { HomeRoute, homeMetadata } from '@/app/_pages/home'

/** Portada en EN. La página está en app/_pages/home.tsx. */

export const metadata: Metadata = homeMetadata('EN')

export default function Page() {
  return <HomeRoute locale="EN" />
}
