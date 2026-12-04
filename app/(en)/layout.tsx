import type { Metadata, Viewport } from 'next'
import type { ReactNode } from 'react'
import { RootShell, rootMetadata, rootViewport } from '@/app/_pages/root-shell'

/**
 * Layout raíz del árbol INGLÉS: la portada, las páginas públicas sin
 * prefijo y todo lo privado (checkout, cuenta, reserva, entradas, panel).
 *
 * El español tiene el suyo en app/(es)/layout.tsx. Son dos grupos de rutas
 * con dos layouts raíz porque solo un layout raíz puede dibujar <html>, y
 * es ahí donde va el idioma. El armazón común está en
 * app/_pages/root-shell.tsx.
 *
 * Lo privado vive en este grupo a propósito: así reservar desde una ficha
 * sigue siendo navegación de cliente. Cambiar de grupo obliga a una recarga
 * completa, y es un precio que solo tiene sentido pagar al cambiar de
 * idioma. Esas páginas llevan noindex y se traducen en el cliente según la
 * cookie, como hasta ahora.
 */

export const metadata: Metadata = rootMetadata('EN')
export const viewport: Viewport = rootViewport

export default function EnglishLayout({ children }: { children: ReactNode }) {
  return <RootShell locale="EN">{children}</RootShell>
}
