import type { Metadata } from 'next'
import { AboutRoute, aboutMetadata } from '@/app/_pages/about'

/** Quiénes somos en ESPAÑOL. La página está en app/_pages/about.tsx. */

export const metadata: Metadata = aboutMetadata('ES')

export default function Page() {
  return <AboutRoute locale="ES" />
}
