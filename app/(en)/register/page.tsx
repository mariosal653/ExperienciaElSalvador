import { Suspense } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/auth-layout'
import { AuthForm } from '@/components/auth/auth-form'
import { auth, enabledSocialProviders } from '@/lib/auth'
import { LOCALE_COOKIE, localeFromCookie } from '@/lib/i18n'

/** Registro. Privada, igual que el acceso: ver app/login/page.tsx. */
export const metadata = { title: 'Create account', robots: { index: false, follow: false } }

export default async function RegisterPage() {
  const session = await auth()
  if (session?.user?.id) redirect('/cuenta')

  // El idioma se lee aquí, en el servidor: así la página sale ya en el
  // idioma del visitante y no cambia de golpe al cargar.
  const locale = localeFromCookie((await cookies()).get(LOCALE_COOKIE)?.value)

  return (
    <AuthShell locale={locale}>
      <Suspense>
        <AuthForm mode="register" socialProviders={enabledSocialProviders()} locale={locale} />
      </Suspense>
    </AuthShell>
  )
}
