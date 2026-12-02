import { CalendarClock, CircleAlert, CircleCheck, Receipt } from 'lucide-react'
import { formatCents } from '@/lib/pricing'
import { MONTHLY_TOTAL_CENTS, SERVICE_FEES, monthLabel, type FeeSummary } from '@/lib/admin/service-fees'
import { FeeSubmitButton } from './fee-submit-button'

/**
 * Vista de /admin/pagos: histórico de las cuotas mensuales del sitio.
 *
 * Solo pinta. Recibe el resumen ya calculado y las dos acciones de
 * servidor, así que se puede revisar con datos de ejemplo sin base.
 */

type Action = (formData: FormData) => Promise<void>

function fecha(value: Date): string {
  return value.toLocaleDateString('es-SV', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/El_Salvador' })
}

export function ServiceFeesView({ summary, markPaid, unmarkPaid }: { summary: FeeSummary; markPaid: Action; unmarkPaid: Action }) {
  const pad = 'px-4 sm:px-6 lg:px-10'
  const pendingTotal = summary.overdueCents + summary.currentDueCents

  return (
    <div className="pb-12">
      {/* Cabecera y resumen ------------------------------------------- */}
      <section className={`bg-[#eeefe6] pb-8 pt-6 ${pad}`}>
        <h1 className="flex items-center gap-2 text-2xl font-medium tracking-tight md:text-3xl">
          <Receipt size={26} strokeWidth={1.8} aria-hidden="true" /> Pagos del sitio
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-[#17181a]/60">
          Cuotas mensuales del sitio web. {SERVICE_FEES.map((fee) => `${fee.label}: ${formatCents(fee.amountCents)}`).join(' · ')}.
          Total al mes: <strong className="font-medium text-[#17181a]">{formatCents(MONTHLY_TOTAL_CENTS)}</strong>.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-[#e3e3de] bg-white p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[#17181a]/60"><CircleCheck size={16} aria-hidden="true" /> Pagado</p>
            <p className="mt-2 text-3xl font-medium tabular-nums">{formatCents(summary.paidCents)}</p>
          </div>
          <div className={`rounded-2xl border p-4 sm:p-5 ${summary.overdueCents > 0 ? 'border-accent-line bg-accent-soft' : 'border-[#e3e3de] bg-white'}`}>
            <p className={`flex items-center gap-2 text-sm ${summary.overdueCents > 0 ? 'text-accent-deep' : 'text-[#17181a]/60'}`}>
              <CircleAlert size={16} aria-hidden="true" /> Atrasado
            </p>
            <p className={`mt-2 text-3xl font-medium tabular-nums ${summary.overdueCents > 0 ? 'text-accent-deep' : ''}`}>{formatCents(summary.overdueCents)}</p>
            <p className="mt-1 text-xs text-[#17181a]/50">Meses ya cerrados sin pagar.</p>
          </div>
          <div className="rounded-2xl border border-[#e3e3de] bg-white p-4 sm:p-5">
            <p className="flex items-center gap-2 text-sm text-[#17181a]/60"><CalendarClock size={16} aria-hidden="true" /> Mes en curso</p>
            <p className="mt-2 text-3xl font-medium tabular-nums">{formatCents(summary.currentDueCents)}</p>
            <p className="mt-1 text-xs text-[#17181a]/50">{summary.currentDueCents > 0 ? 'Pendiente de este mes.' : 'Este mes ya está pagado.'}</p>
          </div>
        </div>
        {pendingTotal > 0 && (
          <p className="mt-3 text-xs text-[#17181a]/60">
            Pendiente en total: <strong className="font-medium text-[#17181a]">{formatCents(pendingTotal)}</strong>
          </p>
        )}
      </section>

      {/* Histórico ----------------------------------------------------- */}
      <section aria-labelledby="historico-pagos" className={`mt-8 ${pad}`}>
        <h2 id="historico-pagos" className="text-lg font-medium tracking-tight">Histórico mensual</h2>
        <ol className="mt-4 grid gap-4">
          {summary.months.map((item) => {
            const done = item.paidCents === item.totalCents
            const status = done
              ? { text: 'Pagado', cls: 'bg-success-soft text-success-dark border-success-line' }
              : item.current
                ? { text: 'Pendiente', cls: 'bg-gold-pale text-gold-ink border-gold-line' }
                : { text: 'Atrasado', cls: 'bg-accent-soft text-accent-deep border-accent-line' }
            return (
              <li key={item.month} className="overflow-hidden rounded-2xl border border-[#e3e3de] bg-white">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ececE7] px-4 py-3 sm:px-5">
                  <h3 className="font-medium">
                    {monthLabel(item.month)}
                    {item.current && <span className="ml-2 text-xs font-normal text-[#17181a]/50">mes en curso</span>}
                  </h3>
                  <div className="flex items-center gap-3">
                    <span className="text-sm tabular-nums text-[#17181a]/60">
                      {formatCents(item.paidCents)} de {formatCents(item.totalCents)}
                    </span>
                    <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${status.cls}`}>{status.text}</span>
                  </div>
                </div>
                <ul className="divide-y divide-[#f2f2ee]">
                  {item.lines.map((line) => (
                    <li key={line.concept} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-5">
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{line.label}</p>
                        <p className="mt-0.5 text-xs text-[#17181a]/50">
                          {line.paid
                            ? line.paidAt
                              ? `Pagado · marcado el ${fecha(line.paidAt)}${line.markedBy ? ` por ${line.markedBy}` : ''}`
                              : 'Pagado · antes de llevar este control'
                            : 'Sin pagar'}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium tabular-nums">{formatCents(line.amountCents)}</span>
                        <form action={line.paid ? unmarkPaid : markPaid}>
                          <input type="hidden" name="month" value={item.month} />
                          <input type="hidden" name="concept" value={line.concept} />
                          <FeeSubmitButton
                            kind={line.paid ? 'unmark' : 'mark'}
                            label={`${line.paid ? 'Deshacer el pago de' : 'Marcar como pagado'} ${line.label.toLowerCase()} de ${monthLabel(item.month).toLowerCase()}`}
                          />
                        </form>
                      </div>
                    </li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
        <p className="mt-4 text-xs leading-relaxed text-[#17181a]/50">
          Cada mes nuevo aparece solo como pendiente. Si una cuota cambia de importe, los pagos ya marcados conservan el
          importe con el que se registraron.
        </p>
      </section>
    </div>
  )
}
