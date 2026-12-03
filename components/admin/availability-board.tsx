import Link from 'next/link'
import { CalendarX2, Lock, LockOpen, RotateCcw, Users } from 'lucide-react'
import type { Board } from '@/lib/admin/availability'
import { shiftMonth } from '@/lib/admin/availability'
import { clearOverride, closeDate, openDate, setCapacity } from '@/app/admin/disponibilidad/actions'
import type { Experience } from '@/lib/data'

/**
 * Calendario de salidas del panel.
 *
 * Un mes por pantalla y una experiencia a la vez: es como se piensa el
 * trabajo («¿qué hago con el puente de agosto?»), no «dame todas las
 * excepciones de la base».
 *
 * Todo son formularios normales con acciones de servidor, sin JavaScript
 * propio: la página se recarga con el dato ya escrito. En una herramienta
 * interna que se usa desde el celular, en la calle y con mala señal, eso
 * vale más que una interfaz que se actualiza sola.
 */

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const MONTH_NAMES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
]

function monthLabel(month: string): string {
  const [year, monthNumber] = month.split('-').map(Number)
  return `${MONTH_NAMES[monthNumber - 1]} de ${year}`
}

/** Celdas vacías antes del día 1 para que la columna caiga en su día. */
function leadingBlanks(firstWeekday: number): number {
  // getDay() da 0 = domingo; la rejilla empieza en lunes.
  return (firstWeekday + 6) % 7
}

export function AvailabilityBoard({
  board,
  experiences,
  error,
}: {
  board: Board
  experiences: Experience[]
  /** Motivo por el que la última acción no se pudo hacer. */
  error?: string
}) {
  const { experience, month, days, totals } = board
  const first = days[0]
  const blanks = first ? leadingBlanks(first.weekday) : 0

  const href = (id: string, target: string) => `/admin/disponibilidad?id=${id}&mes=${target}`

  return (
    <div className="grid gap-6">
      <header className="grid gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand">Disponibilidad</h1>
          <p className="mt-1 text-sm text-muted">
            Cierra una fecha o cámbiale el cupo sin tocar el código. Lo que se guarda aquí se ve al
            instante en el calendario del checkout.
          </p>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent-deep">
            {error}
          </p>
        )}

        {/* Qué experiencia ------------------------------------------- */}
        <nav aria-label="Experiencia" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none]">
          {experiences.map((item) => {
            const current = item.id === experience.id
            return (
              <Link
                key={item.id}
                href={href(item.id, month)}
                aria-current={current ? 'page' : undefined}
                className={`shrink-0 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                  current ? 'border-brand bg-brand text-white' : 'border-line bg-white text-brand hover:bg-surface-mint'
                }`}
              >
                {item.title}
              </Link>
            )
          })}
        </nav>
      </header>

      <section className="rounded-2xl bg-white p-5 shadow-card md:p-7">
        {/* Mes y resumen ---------------------------------------------- */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Link
              href={href(experience.id, shiftMonth(month, -1))}
              className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-brand transition hover:bg-surface-mint"
            >
              ← Mes anterior
            </Link>
            <h2 className="px-1 text-lg font-semibold capitalize text-brand">{monthLabel(month)}</h2>
            <Link
              href={href(experience.id, shiftMonth(month, 1))}
              className="rounded-full border border-line px-3 py-1.5 text-xs font-bold text-brand transition hover:bg-surface-mint"
            >
              Mes siguiente →
            </Link>
          </div>

          <dl className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
            <div>
              <dt className="font-semibold text-muted">Salidas abiertas</dt>
              <dd className="text-base font-semibold text-brand">{totals.departures}</dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">Cerradas</dt>
              <dd className="text-base font-semibold text-brand">{totals.closed}</dd>
            </div>
            <div>
              <dt className="font-semibold text-muted">Plazas vendidas</dt>
              <dd className="text-base font-semibold text-brand">
                {totals.taken} <span className="text-sm font-normal text-muted">/ {totals.seats}</span>
              </dd>
            </div>
          </dl>
        </div>

        {/* Rejilla del mes -------------------------------------------- */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-bold uppercase tracking-wider text-muted">
          {WEEKDAYS.map((day, index) => (
            <span key={`${day}-${index}`}>{day}</span>
          ))}
        </div>

        <div className="mt-2 grid grid-cols-7 gap-1.5">
          {Array.from({ length: blanks }, (_, index) => (
            <span key={`blank-${index}`} aria-hidden="true" />
          ))}

          {days.map((day) => {
            const number = Number(day.date.slice(-2))

            // Día en que la experiencia no sale: no hay nada que decidir.
            if (!day.operates) {
              return (
                <div
                  key={day.date}
                  className="min-h-28 rounded-xl border border-dashed border-line-soft bg-surface-soft p-2 text-left"
                >
                  <span className="text-sm font-semibold text-faint">{number}</span>
                  <span className="mt-1 block text-[11px] leading-tight text-faint">No opera</span>
                </div>
              )
            }

            const full = !day.closed && day.remaining === 0
            const tone = day.closed
              ? 'border-accent-line bg-accent-soft'
              : full
                ? 'border-gold-line bg-gold-pale'
                : day.taken > 0
                  ? 'border-success-line bg-success-soft'
                  : 'border-line bg-white'

            return (
              <div key={day.date} className={`min-h-28 rounded-xl border p-2 text-left ${tone} ${day.past ? 'opacity-60' : ''}`}>
                <div className="flex items-baseline justify-between gap-1">
                  <span className="text-sm font-semibold text-brand">{number}</span>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-muted">
                    <Users size={11} aria-hidden="true" />
                    {day.taken}/{day.capacity}
                  </span>
                </div>

                {day.closed && (
                  <span className="mt-1 flex items-center gap-1 text-[11px] font-bold text-accent-deep">
                    <CalendarX2 size={11} aria-hidden="true" />
                    Cerrada
                  </span>
                )}
                {!day.closed && full && (
                  <span className="mt-1 block text-[11px] font-bold text-gold-ink">Completa</span>
                )}
                {!day.closed && !full && (
                  <span className="mt-1 block text-[11px] text-muted">{day.remaining} libres</span>
                )}
                {day.capacityOverride !== null && (
                  <span className="mt-0.5 block text-[11px] text-muted">Cupo a mano</span>
                )}

                {/* Acciones. En fechas pasadas no se ofrecen: no hay nada
                    que cambiar en una salida que ya ocurrió. */}
                {!day.past && (
                  <div className="mt-2 grid gap-1.5">
                    <form action={day.closed ? openDate : closeDate}>
                      <input type="hidden" name="experienceId" value={experience.id} />
                      <input type="hidden" name="date" value={day.date} />
                      <button
                        type="submit"
                        className="flex w-full items-center justify-center gap-1 rounded-lg border border-line bg-white px-1.5 py-1 text-[11px] font-bold text-brand transition hover:bg-surface-mint"
                      >
                        {day.closed ? <LockOpen size={11} /> : <Lock size={11} />}
                        {day.closed ? 'Abrir' : 'Cerrar'}
                      </button>
                    </form>

                    <form action={setCapacity} className="flex gap-1">
                      <input type="hidden" name="experienceId" value={experience.id} />
                      <input type="hidden" name="date" value={day.date} />
                      <label className="sr-only" htmlFor={`cap-${day.date}`}>
                        Cupo del {day.date}
                      </label>
                      <input
                        id={`cap-${day.date}`}
                        name="capacity"
                        type="number"
                        min={day.taken}
                        max={experience.maxPeople}
                        defaultValue={day.capacityOverride ?? ''}
                        placeholder={String(experience.maxPeople)}
                        className="w-full min-w-0 rounded-lg border border-line bg-white px-1.5 py-1 text-[11px] font-semibold text-brand outline-none focus:border-brand"
                      />
                      <button
                        type="submit"
                        className="shrink-0 rounded-lg bg-brand px-2 py-1 text-[11px] font-bold text-white transition hover:bg-brand-dark"
                      >
                        OK
                      </button>
                    </form>

                    {(day.closed || day.capacityOverride !== null) && (
                      <form action={clearOverride}>
                        <input type="hidden" name="experienceId" value={experience.id} />
                        <input type="hidden" name="date" value={day.date} />
                        <button
                          type="submit"
                          className="flex w-full items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[11px] font-bold text-muted transition hover:bg-white hover:text-brand"
                        >
                          <RotateCcw size={11} />
                          Quitar excepción
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-muted">
          El cupo vacío significa «el del catálogo» ({experience.maxPeople} personas). No se puede cerrar
          una fecha que ya tiene reservas ni bajar el cupo por debajo de las plazas vendidas: para eso
          hay que cancelar las reservas una a una desde el tablero.
        </p>
      </section>
    </div>
  )
}
