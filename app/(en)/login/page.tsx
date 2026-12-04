import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-layout'
import { AuthForm } from '@/components/auth/auth-form'
import { auth, enabledSocialProviders } from '@/lib/auth'
import { LOCALE_COOKIE, localeFromCookie } from '@/lib/i18n'

/**
 * Acceso. Privada: no se indexa y no tiene versión `/es` propia; el idioma
 * lo lleva la cookie que deja el sitio público (ver lib/i18n.ts).
 */
export const metadata = { title: 'Sign in', robots: { index: false, follow: false } }

export default async function LoginPage() {
  // Quien ya tiene sesion no necesita ver el formulario.
  const session = await auth()
  if (session?.user?.id) redirect('/cuenta')

  // El idioma se lee aquí, en el servidor: así la página sale ya en el
  // idioma del visitante y no cambia de golpe al cargar.
  const locale = localeFromCookie((await cookies()).get(LOCALE_COOKIE)?.value)

  return (
    <AuthShell locale={locale}>
      <Suspense>
        <AuthForm mode="login" socialProviders={enabledSocialProviders()} locale={locale} />
      </Suspense>
    </AuthShell>
  )
}
