'use client'

import NextLink from 'next/link'
import type { ComponentProps } from 'react'
import { useLanguage } from '@/components/i18n/language-provider'
import { withLocale } from '@/lib/i18n'

type Props = ComponentProps<typeof NextLink>

/**
 * Enlace interno que conserva el idioma.
 *
 * Cada página pública vive en dos direcciones y el prefijo `/es` es lo que
 * las distingue (ver lib/i18n.ts). Si los enlaces se escribieran a pelo,
 * un visitante en español saltaría al inglés al primer clic. Este Link
 * añade el prefijo cuando toca y deja intactas las anclas, los enlaces
 * externos y las rutas que no se duplican (checkout, cuenta, panel).
 *
 * Se usa como sustituto directo de `next/link` en los componentes de
 * cliente del sitio público: mismo nombre por defecto, mismas props.
 */
export default function Link({ href, ...rest }: Props) {
  const { lang } = useLanguage()
  const resolved = typeof href === 'string' ? withLocale(href, lang) : href
  return <NextLink href={resolved} {...rest} />
}
