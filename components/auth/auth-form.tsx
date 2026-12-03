'use client'

import { useState, type FormEvent } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { Loader2, Eye, EyeOff } from 'lucide-react'
import { GoogleIcon, FacebookIcon } from '@/components/reviews/platform-icons'
import { useLanguage } from '@/components/i18n/language-provider'
import type { Locale } from '@/lib/data'

type Mode = 'login' | 'register'

/**
 * Traduce el `?error=` con el que vuelve Auth.js a una clave del
 * diccionario de arriba.
 *
 * Auth.js no enseña errores por su cuenta: redirige a la página indicada en
 * `pages.error` (aquí /login) con el motivo en la URL. Si nadie lee ese
 * parámetro —que es lo que pasaba— el visitante vuelve de Google a un
 * formulario en blanco, sin una sola palabra sobre por qué no entró.
 *
 * El caso que de verdad ocurre es OAuthAccountNotLinked: alguien que se
 * registró con su Gmail y contraseña y más tarde pulsa «Continuar con
 * Google». Auth.js NO enlaza las dos cuentas solas —`lib/auth.ts` lo
 * decide con `allowDangerousEmailAccountLinking: false`— y rechaza la
 * entrada. Sin explicación, parece que la cuenta no existe.
 *
 * Los demás códigos del proveedor (OAuthSignin, OAuthCallback,
 * OAuthCreateAccount, Callback…) son fallos de ida o vuelta con Google y
 * para el visitante significan lo mismo: no se pudo, inténtalo de otra
 * forma. Se agrupan en un solo mensaje en vez de traducir una lista que
 * cambia con cada versión de Auth.js.
 */
function oauthErrorKey(code: string): string {
  if (code === 'OAuthAccountNotLinked') return 'OAuthAccountNotLinked'
  if (code === 'AccessDenied') return 'AccessDenied'
  if (code === 'Configuration') return 'Configuration'
  return 'oauthFailed'
}

const COPY = {
  ES: {
    loginTitle: 'Bienvenido de vuelta',
    loginSub: 'Entra para ver tus experiencias y tus beneficios.',
    registerTitle: 'Crea tu cuenta',
    registerSub: 'Regístrate y llévate un 25 % en tu primera experiencia.',
    name: 'Nombre',
    email: 'Correo',
    password: 'Contraseña',
    login: 'Iniciar sesión',
    register: 'Crear cuenta',
    or: 'o continúa con',
    toRegister: '¿No tienes cuenta? Crear una',
    toLogin: '¿Ya tienes cuenta? Iniciar sesión',
    show: 'Mostrar contraseña',
    hide: 'Ocultar contraseña',
    errors: {
      tooShort: 'Escribe tu nombre completo.',
      invalidEmail: 'Ese correo no parece válido.',
      passwordTooShort: 'Usa al menos 8 caracteres.',
      passwordNeedsLetter: 'Incluye al menos una letra.',
      passwordNeedsNumber: 'Incluye al menos un número.',
      emailTaken: 'Ya existe una cuenta con ese correo. ¿Quieres iniciar sesión?',
      credentials: 'Correo o contraseña incorrectos.',
      databaseNotConfigured: 'La base de datos no está configurada. Ejecuta: pnpm bootstrap y reinicia el servidor.',
      prismaClientMissing: 'Falta generar el cliente de Prisma. Ejecuta: pnpm install',
      databaseUnreachable: 'No se pudo conectar con la base de datos. Verifica que esté disponible.',
      databaseNotMigrated: 'Faltan las tablas de la base de datos. Ejecuta: pnpm bootstrap',
      network: 'No hay conexión con el servidor. Revisa tu red e intenta de nuevo.',
      invalidBody: 'No pudimos leer los datos enviados. Recarga la página.',
      validationError: 'Revisa los campos marcados.',
      createdButNotSignedIn: 'Tu cuenta se creó correctamente, pero no pudimos iniciar sesión automáticamente. Entra desde la pantalla de inicio de sesión.',
      internalError: 'Error inesperado del servidor. Vuelve a intentarlo en un momento.',
      // Vuelta de Google o Facebook cuando algo sale mal. Ver oauthErrorKey.
      OAuthAccountNotLinked: 'Ya tienes una cuenta con ese correo, creada con contraseña. Entra con tu contraseña aquí abajo; después podrás usar Google desde tu cuenta.',
      AccessDenied: 'No diste permiso a Experiences in El Salvador para usar tu cuenta de Google. Vuelve a intentarlo y acepta para continuar.',
      Configuration: 'El acceso con Google todavía no está configurado en el servidor. Entra con tu correo y contraseña.',
      oauthFailed: 'No pudimos completar el acceso con Google. Intenta de nuevo o entra con tu correo y contraseña.',
    } as Record<string, string>,
    hint: 'Mínimo 8 caracteres, con letras y números.',
  },
  EN: {
    loginTitle: 'Welcome back',
    loginSub: 'Sign in to see your experiences and benefits.',
    registerTitle: 'Create your account',
    registerSub: 'Sign up and get 25% off your first experience.',
    name: 'Name',
    email: 'Email',
    password: 'Password',
    login: 'Sign in',
    register: 'Create account',
    or: 'or continue with',
    toRegister: "Don't have an account? Create one",
    toLogin: 'Already have an account? Sign in',
    show: 'Show password',
    hide: 'Hide password',
    errors: {
      tooShort: 'Enter your full name.',
      invalidEmail: 'That email does not look valid.',
      passwordTooShort: 'Use at least 8 characters.',
      passwordNeedsLetter: 'Include at least one letter.',
      passwordNeedsNumber: 'Include at least one number.',
      emailTaken: 'An account with that email already exists. Want to sign in?',
      credentials: 'Wrong email or password.',
      databaseNotConfigured: 'The database is not configured. Run: pnpm bootstrap and restart the server.',
      prismaClientMissing: 'The Prisma client is not generated. Run: pnpm install',
      databaseUnreachable: 'Could not reach the database. Check that it is running.',
      databaseNotMigrated: 'Database tables are missing. Run: pnpm bootstrap',
      network: 'No connection to the server. Check your network and try again.',
      invalidBody: 'We could not read the submitted data. Reload the page.',
      validationError: 'Check the highlighted fields.',
      createdButNotSignedIn: 'Your account was created, but we could not sign you in automatically. Please use the sign-in screen.',
      internalError: 'Unexpected server error. Please try again shortly.',
      // Coming back from Google or Facebook when something went wrong.
      OAuthAccountNotLinked: 'You already have an account with that email, created with a password. Sign in with your password below; you can use Google from your account afterwards.',
      AccessDenied: 'You did not grant Experiences in El Salvador access to your Google account. Try again and accept to continue.',
      Configuration: 'Google sign-in is not configured on the server yet. Please sign in with your email and password.',
      oauthFailed: 'We could not complete the Google sign-in. Try again or sign in with your email and password.',
    } as Record<string, string>,
    hint: 'At least 8 characters, with letters and numbers.',
  },
}

export function AuthForm({
  mode,
  socialProviders,
  locale,
}: {
  mode: Mode
  socialProviders: string[]
  /** Idioma leído de la cookie en el servidor. Ver AuthShell. */
  locale?: Locale
}) {
  const { lang: contextLang } = useLanguage()
  const t = COPY[locale ?? contextLang]
  const router = useRouter()
  const params = useSearchParams()
  const next = params.get('next') ?? '/cuenta'

  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})

  /**
   * Motivo con el que Auth.js devolvió al visitante desde Google.
   *
   * Se lee UNA vez, al montar, y no directamente de la URL en cada
   * dibujado: en cuanto el visitante hace algo —enviar el formulario o
   * volver a pulsar Google— el aviso sobra, y si se leyera de la URL
   * reaparecería al limpiarlo, porque el parámetro sigue ahí.
   */
  const [authError, setAuthError] = useState<string | null>(() => params.get('error'))

  // El mensaje del formulario manda sobre el de la vuelta de Google: es
  // más reciente y responde a lo último que hizo el visitante.
  const shownError = formError ?? (authError ? t.errors[oauthErrorKey(authError)] : null)

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setFormError(null)
    setAuthError(null)
    setFields({})

    const data = new FormData(event.currentTarget)
    const email = String(data.get('email') ?? '')
    const password = String(data.get('password') ?? '')
    const name = String(data.get('name') ?? '')

    // Distingue "no llegué al servidor" de "el servidor respondió mal".
    let created = false

    if (mode === 'register') {
      let response: Response
      try {
        response = await fetch('/api/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        })
      } catch {
        setFormError(t.errors.network)
        setLoading(false)
        return
      }

      const payload = await response.json().catch(() => ({ code: 'internalError' }))

      if (!response.ok) {
        // El endpoint devuelve { ok:false, code, fields? }.
        if (payload.fields) setFields(payload.fields)
        setFormError(t.errors[payload.code] ?? t.errors.internalError)
        setLoading(false)
        return
      }

      created = true
    }

    // Tras registrarse se inicia sesión automáticamente.
    let result
    try {
      result = await signIn('credentials', { email, password, redirect: false })
    } catch {
      // La cuenta SÍ se creó: decirlo, en vez de dar un error que sugiere
      // que hay que volver a registrarse.
      setFormError(created ? t.errors.createdButNotSignedIn : t.errors.network)
      setLoading(false)
      return
    }

    if (result?.error) {
      setFormError(created ? t.errors.createdButNotSignedIn : t.errors.credentials)
      setLoading(false)
      return
    }

    router.push(next)
    router.refresh()
  }

  const title = mode === 'login' ? t.loginTitle : t.registerTitle
  const subtitle = mode === 'login' ? t.loginSub : t.registerSub

  /** El enlace al otro formulario conserva a dónde iba el visitante. */
  const switchHref = `${mode === 'login' ? '/register' : '/login'}${
    next !== '/cuenta' ? `?next=${encodeURIComponent(next)}` : ''
  }`

  return (
    /*
      Sin logotipo propio: la marca la pone AuthShell, en la mitad de la
      foto. Repetirla aquí dejaba el nombre del negocio dos veces en la
      misma pantalla.
    */
    <div className="w-full rounded-[1.75rem] bg-white p-7 shadow-float md:p-9">
      <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-brand">{title}</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">{subtitle}</p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4" noValidate>
        {mode === 'register' && (
          <Field
            label={t.name}
            name="name"
            type="text"
            autoComplete="name"
            error={fields.name ? t.errors[fields.name] : undefined}
            disabled={loading}
          />
        )}

        <Field
          label={t.email}
          name="email"
          type="email"
          autoComplete="email"
          error={fields.email ? t.errors[fields.email] : undefined}
          disabled={loading}
        />

        <div>
          <Field
            label={t.password}
            name="password"
            type={showPassword ? 'text' : 'password'}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            error={fields.password ? t.errors[fields.password] : undefined}
            disabled={loading}
            trailing={
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                aria-label={showPassword ? t.hide : t.show}
                className="grid h-8 w-8 place-items-center rounded-full text-faint transition hover:bg-surface-mint hover:text-brand"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            }
          />
          {mode === 'register' && !fields.password && (
            <p className="mt-1.5 text-xs text-muted">{t.hint}</p>
          )}
        </div>

        {shownError && (
          <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent-deep">
            {shownError}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-1 flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading && <Loader2 size={16} className="animate-spin" />}
          {mode === 'login' ? t.login : t.register}
        </button>
      </form>

      {socialProviders.length > 0 && (
        <>
          <div className="my-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-line" />
            <span className="text-xs font-medium text-muted">{t.or}</span>
            <span className="h-px flex-1 bg-line" />
          </div>

          <div className="flex flex-col gap-3">
            {socialProviders.includes('google') && (
              <SocialButton provider="google" label="Google" onClick={() => signIn('google', { redirectTo: next })} disabled={loading}>
                <GoogleIcon className="h-4 w-4" />
              </SocialButton>
            )}
            {socialProviders.includes('facebook') && (
              <SocialButton provider="facebook" label="Facebook" onClick={() => signIn('facebook', { redirectTo: next })} disabled={loading}>
                <FacebookIcon className="h-4 w-4" />
              </SocialButton>
            )}
          </div>
        </>
      )}

      <p className="mt-7 text-center text-sm text-muted">
        <a
          href={switchHref}
          className="font-bold text-accent underline-offset-4 hover:underline"
        >
          {mode === 'login' ? t.toRegister : t.toLogin}
        </a>
      </p>
    </div>
  )
}

function Field({
  label,
  name,
  type,
  autoComplete,
  error,
  disabled,
  trailing,
}: {
  label: string
  name: string
  type: string
  autoComplete: string
  error?: string
  disabled?: boolean
  trailing?: React.ReactNode
}) {
  const id = `field-${name}`
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-muted">
        {label}
      </label>
      <div
        className={`flex items-center gap-2 rounded-xl border bg-white px-4 py-3 transition focus-within:border-brand ${
          error ? 'border-accent' : 'border-line'
        }`}
      >
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          disabled={disabled}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="w-full bg-transparent text-sm font-medium text-brand outline-none placeholder:text-muted disabled:opacity-60"
        />
        {trailing}
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs font-medium text-accent-deep">
          {error}
        </p>
      )}
    </div>
  )
}

function SocialButton({
  label,
  onClick,
  disabled,
  children,
}: {
  provider: string
  label: string
  onClick: () => void
  disabled?: boolean
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="flex items-center justify-center gap-2.5 rounded-full border border-line bg-white px-5 py-3 text-sm font-semibold text-brand transition hover:bg-surface-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-60"
    >
      {children}
      {label}
    </button>
  )
}
