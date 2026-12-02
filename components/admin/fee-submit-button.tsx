'use client'

import { useFormStatus } from 'react-dom'
import { Check, Loader2, RotateCcw } from 'lucide-react'

/**
 * Botón de las cuotas del sitio. Muestra «Guardando…» mientras la acción
 * de servidor responde, para que no se pulse dos veces.
 */
export function FeeSubmitButton({ kind, label }: { kind: 'mark' | 'unmark'; label: string }) {
  const { pending } = useFormStatus()
  const base =
    'inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition disabled:cursor-wait disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#17181a]'
  return kind === 'mark' ? (
    <button type="submit" disabled={pending} aria-label={label} className={`${base} bg-[#17181a] text-white hover:bg-black`}>
      {pending ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <Check size={14} aria-hidden="true" />}
      {pending ? 'Guardando…' : 'Marcar pagado'}
    </button>
  ) : (
    <button type="submit" disabled={pending} aria-label={label} className={`${base} text-[#17181a]/60 hover:bg-[#f2f2ee] hover:text-[#17181a]`}>
      {pending ? <Loader2 size={14} className="animate-spin" aria-hidden="true" /> : <RotateCcw size={14} aria-hidden="true" />}
      {pending ? 'Guardando…' : 'Deshacer'}
    </button>
  )
}
