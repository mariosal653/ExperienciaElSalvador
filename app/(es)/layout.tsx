import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { RootShell, rootMetadata, rootViewport } from '@/app/_pages/root-shell'

/**
 * Layout raíz del árbol ESPAÑOL (/es/...). Ver app/(en)/layout.tsx: lo
 * único que cambia entre los dos es el idioma que declara el HTML.
 */

export const metadata: Metadata = rootMetadata('ES')
export const viewport: Viewport = rootViewport

export default function SpanishLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="ES">{children}</RootShell>
}
