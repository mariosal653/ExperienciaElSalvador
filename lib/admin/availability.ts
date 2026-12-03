import { prisma } from '../db'
import { type Experience } from '../data'
import { getCatalogData } from '../catalog/source'
import { checkBookableDate, daysOfMonth } from '../availability'
import { todayInElSalvador } from '../dates'

/**
 * Disponibilidad vista desde el panel. SOLO SERVIDOR.
 *
 * El modelo `Availability` existía desde el principio y la web ya lo
 * respeta —cerrar una fecha o bajarle el cupo se nota en el calendario del
 * checkout—, pero no había ninguna pantalla para escribirlo: había que
 * entrar a la base de datos a mano. Esto es esa pantalla.
 *
 * Aquí se junta, para cada día del mes: si la experiencia sale ese día,
 * qué cupo tiene (el del catálogo o el que se haya fijado a mano),
 * cuántas plazas están ocupadas y si la fecha está cerrada.
 */

export type BoardDay = {
  date: string
  /** Día de la semana, 0 = domingo. */
  weekday: number
  /** ¿Sale la experiencia ese día del calendario del catálogo? */
  operates: boolean
  /** ¿Está dentro del plazo reservable (de mañana a un año)? */
  bookable: boolean
  /** Cerrada a mano por el operador. */
  closed: boolean
  /** Cupo fijado a mano, o null si vale el del catálogo. */
  capacityOverride: number | null
  /** El cupo que de verdad se aplica. */
  capacity: number
  taken: number
  remaining: number
  note: string | null
  past: boolean
}

export type Board = {
  experience: Experience
  month: string
  days: BoardDay[]
  /** Resumen del mes, para la cabecera. */
  totals: { departures: number; closed: number; taken: number; seats: number }
}

/** AAAA-MM, o el mes de hoy si lo que llega no sirve. */
export function parseMonth(value: unknown, now = new Date()): string {
  const text = Array.isArray(value) ? value[0] : value
  return typeof text === 'string' && /^\d{4}-\d{2}$/.test(text) ? text : todayInElSalvador(now).slice(0, 7)
}

/** El mes anterior y el siguiente, para los botones de navegación. */
export function shiftMonth(month: string, delta: number): string {
  const [year, monthNumber] = month.split('-').map(Number)
  const date = new Date(year, monthNumber - 1 + delta, 1)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** Las experiencias que se pueden gestionar, en el orden del catálogo. */
export async function manageableExperiences(): Promise<Experience[]> {
  return (await getCatalogData()).catalog
}

export async function findManageable(id: string | undefined): Promise<Experience | null> {
  const list = await manageableExperiences()
  if (!id) return list[0] ?? null
  return list.find((item) => item.id === id) ?? null
}

export async function getBoard(experience: Experience, month: string, now = new Date()): Promise<Board> {
  const prefix = `${month}-`
  const today = todayInElSalvador(now)

  const [overrides, taken] = await Promise.all([
    prisma.availability.findMany({ where: { experienceId: experience.id, date: { startsWith: prefix } } }),
    prisma.booking.groupBy({
      by: ['date'],
      _sum: { people: true },
      where: {
        experienceId: experience.id,
        date: { startsWith: prefix },
        OR: [
          { status: { in: ['PAID', 'CONFIRMED', 'COMPLETED'] } },
          { status: 'PENDING_PAYMENT', holdExpiresAt: { gt: now } },
        ],
      },
    }),
  ])

  const overrideByDate = new Map(overrides.map((row) => [row.date, row]))
  const takenByDate = new Map(taken.map((row) => [row.date, row._sum.people ?? 0]))

  const days: BoardDay[] = daysOfMonth(month).map((date) => {
    const override = overrideByDate.get(date)
    const weekday = new Date(`${date}T12:00:00`).getDay()
    const operates = experience.weekdays.includes(weekday)
    const closed = override?.closed ?? false
    const capacity = override?.capacity ?? experience.maxPeople
    const seatsTaken = takenByDate.get(date) ?? 0

    return {
      date,
      weekday,
      operates,
      bookable: checkBookableDate(experience, date, now).ok,
      closed,
      capacityOverride: override?.capacity ?? null,
      capacity,
      taken: seatsTaken,
      remaining: closed ? 0 : Math.max(0, capacity - seatsTaken),
      note: override?.note ?? null,
      past: date < today,
    }
  })

  const open = days.filter((day) => day.operates && !day.closed)
  return {
    experience,
    month,
    days,
    totals: {
      departures: open.length,
      closed: days.filter((day) => day.operates && day.closed).length,
      taken: days.reduce((sum, day) => sum + day.taken, 0),
      seats: open.reduce((sum, day) => sum + day.capacity, 0),
    },
  }
}
