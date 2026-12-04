import type { Metadata } from 'next'
import { HomeRoute, homeMetadata } from '@/app/_pages/home'

/** Portada en ES. La página está en app/_pages/home.tsx. */

export const metadata: Metadata = homeMetadata('ES')

export default function Page() {
  return <HomeRoute locale="ES" />
}
