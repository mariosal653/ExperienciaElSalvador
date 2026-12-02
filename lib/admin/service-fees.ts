/**
 * Cuotas mensuales del sitio: lo que el negocio paga cada mes por la web.
 * Control interno de /admin/pagos; no tiene que ver con las reservas.
 *
 * Aquí viven los conceptos, los importes y el mes de inicio. La base solo
 * guarda qué mes y concepto se marcó como pagado (ServiceFeePayment), así
 * que el calendario de meses se calcula siempre hasta el mes en curso y
 * los meses nuevos aparecen solos como pendientes.
 *
 * Si una cuota cambia de importe, se cambia aquí: los pagos ya registrados
 * conservan el importe con el que se marcaron.
 */

export type ServiceFeeConcept = 'DESARROLLO' | 'HOSTING'

export const SERVICE_FEES: Array<{ concept: ServiceFeeConcept; label: string; amountCents: number }> = [
  { concept: 'DESARROLLO', label: 'Desarrollo, mantenimiento y mejoras del sitio', amountCents: 4000 },
  { concept: 'HOSTING', label: 'Licencia de Netlify y base de datos', amountCents: 1800 },
]

/** Primer mes con cuota (octubre de 2026). */
export const FIRST_FEE_MONTH = '2026-10'

export const MONTHLY_TOTAL_CENTS = SERVICE_FEES.reduce((sum, fee) => sum + fee.amountCents, 0)

export function isServiceFeeConcept(value: unknown): value is ServiceFeeConcept {
  return SERVICE_FEES.some((fee) => fee.concept === value)
}

/** Lo que el panel necesita de un pago registrado. */
export type RecordedFee = {
  month: string
  concept: ServiceFeeConcept
  amountCents: number
  paidAt: Date | null
  markedBy: string | null
}

export type FeeLine = {
  concept: ServiceFeeConcept
  label: string
  amountCents: number
  paid: boolean
  paidAt: Date | null
  markedBy: string | null
}

export type FeeMonth = {
  /** AAAA-MM */
  month: string
  lines: FeeLine[]
  totalCents: number
  paidCents: number
  /** Mes en curso: todavía está dentro de su plazo. */
  current: boolean
}

export type FeeSummary = {
  months: FeeMonth[]
  paidCents: number
  /** Pendiente de meses ya cerrados: es lo atrasado. */
  overdueCents: number
  /** Pendiente del mes en curso. */
  currentDueCents: number
}

/** ¿Es un mes válido AAAA-MM? */
export function isMonth(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-(0[1-9]|1[0-2])$/.test(value)
}

function nextMonth(month: string): string {
  const [year, m] = month.split('-').map(Number)
  return m === 12 ? `${year + 1}-01` : `${year}-${String(m + 1).padStart(2, '0')}`
}

/** Meses con cuota, del primero al mes en curso (ambos incluidos). */
export function feeMonths(currentMonth: string, firstMonth = FIRST_FEE_MONTH): string[] {
  const months: string[] = []
  for (let month = firstMonth; month <= currentMonth; month = nextMonth(month)) months.push(month)
  return months
}

/** Mes en curso en El Salvador, AAAA-MM. */
export function currentMonthSv(now = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'America/El_Salvador' }).slice(0, 7)
}

/**
 * Cruza el calendario de cuotas con los pagos registrados. Los meses van
 * del más reciente al más antiguo, que es como se revisa un histórico.
 */
export function buildFeeSummary(recorded: RecordedFee[], currentMonth: string): FeeSummary {
  const byKey = new Map(recorded.map((item) => [`${item.month}|${item.concept}`, item]))

  const months = feeMonths(currentMonth)
    .reverse()
    .map((month): FeeMonth => {
      const lines = SERVICE_FEES.map((fee): FeeLine => {
        const payment = byKey.get(`${month}|${fee.concept}`)
        return {
          concept: fee.concept,
          label: fee.label,
          amountCents: payment?.amountCents ?? fee.amountCents,
          paid: Boolean(payment),
          paidAt: payment?.paidAt ?? null,
          markedBy: payment?.markedBy ?? null,
        }
      })
      return {
        month,
        lines,
        totalCents: lines.reduce((sum, line) => sum + line.amountCents, 0),
        paidCents: lines.filter((line) => line.paid).reduce((sum, line) => sum + line.amountCents, 0),
        current: month === currentMonth,
      }
    })

  const pending = (list: FeeMonth[]) => list.reduce((sum, item) => sum + (item.totalCents - item.paidCents), 0)
  return {
    months,
    paidCents: months.reduce((sum, item) => sum + item.paidCents, 0),
    overdueCents: pending(months.filter((item) => !item.current)),
    currentDueCents: pending(months.filter((item) => item.current)),
  }
}

/** «noviembre de 2026» */
export function monthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number)
  const label = new Date(Date.UTC(year, m - 1, 15)).toLocaleDateString('es-SV', { month: 'long', year: 'numeric', timeZone: 'UTC' })
  return label.charAt(0).toUpperCase() + label.slice(1)
}
