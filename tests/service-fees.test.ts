import { describe, it, expect } from 'vitest'
import {
  MONTHLY_TOTAL_CENTS,
  SERVICE_FEES,
  buildFeeSummary,
  feeMonths,
  isMonth,
  monthLabel,
  type RecordedFee,
} from '../lib/admin/service-fees'

/** Cuotas mensuales del sitio (/admin/pagos). Sin base de datos. */

const october: RecordedFee[] = [
  { month: '2026-10', concept: 'DESARROLLO', amountCents: 4000, paidAt: null, markedBy: null },
  { month: '2026-10', concept: 'HOSTING', amountCents: 1800, paidAt: null, markedBy: null },
]

describe('cuotas del sitio', () => {
  it('son $40 de desarrollo y $18 de Netlify y base de datos: $58 al mes', () => {
    expect(SERVICE_FEES.map((fee) => fee.amountCents)).toEqual([4000, 1800])
    expect(MONTHLY_TOTAL_CENTS).toBe(5800)
  })

  it('los meses van de octubre de 2026 al mes en curso, cruzando el año', () => {
    expect(feeMonths('2026-12')).toEqual(['2026-10', '2026-11', '2026-12'])
    expect(feeMonths('2027-02')).toEqual(['2026-10', '2026-11', '2026-12', '2027-01', '2027-02'])
  })

  it('octubre pagado y noviembre pendiente: lo de noviembre es atraso; diciembre, el mes en curso', () => {
    const summary = buildFeeSummary(october, '2026-12')
    expect(summary.months.map((item) => item.month)).toEqual(['2026-12', '2026-11', '2026-10'])
    expect(summary.paidCents).toBe(5800)
    expect(summary.overdueCents).toBe(5800)
    expect(summary.currentDueCents).toBe(5800)
    const nov = summary.months.find((item) => item.month === '2026-11')!
    expect(nov.lines.every((line) => !line.paid)).toBe(true)
  })

  it('estado real al 2 de diciembre: noviembre solo debe el desarrollo ($40)', () => {
    const summary = buildFeeSummary(
      [...october, { month: '2026-11', concept: 'HOSTING', amountCents: 1800, paidAt: null, markedBy: null }],
      '2026-12',
    )
    expect(summary.paidCents).toBe(7600)
    expect(summary.overdueCents).toBe(4000)
    expect(summary.currentDueCents).toBe(5800)
    const nov = summary.months.find((item) => item.month === '2026-11')!
    expect(nov.lines.find((line) => line.concept === 'DESARROLLO')?.paid).toBe(false)
    expect(nov.lines.find((line) => line.concept === 'HOSTING')?.paid).toBe(true)
  })

  it('un pago parcial deja pendiente solo el otro concepto', () => {
    const summary = buildFeeSummary(
      [...october, { month: '2026-11', concept: 'HOSTING', amountCents: 1800, paidAt: new Date(), markedBy: 'admin@x.com' }],
      '2026-11',
    )
    expect(summary.overdueCents).toBe(0)
    expect(summary.currentDueCents).toBe(4000)
  })

  it('el histórico conserva el importe con que se pagó aunque la cuota cambie', () => {
    const summary = buildFeeSummary([{ month: '2026-10', concept: 'DESARROLLO', amountCents: 3500, paidAt: null, markedBy: null }], '2026-10')
    expect(summary.months[0].lines[0].amountCents).toBe(3500)
  })

  it('valida meses y los nombra en español', () => {
    expect(isMonth('2026-11')).toBe(true)
    expect(isMonth('2026-13')).toBe(false)
    expect(isMonth('noviembre')).toBe(false)
    expect(monthLabel('2026-11')).toBe('Noviembre de 2026')
  })
})
