import type { Metadata } from 'next'
import { AboutRoute, aboutMetadata } from '@/app/_pages/about'

/** Quiénes somos en INGLÉS. La página está en app/_pages/about.tsx. */

export const metadata: Metadata = aboutMetadata('EN')

export default function Page() {
  return <AboutRoute locale="EN" />
}
