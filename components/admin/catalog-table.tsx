import Link from 'next/link'
import { ArrowDown, ArrowUp, Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react'
import { deleteExperience, moveExperience, toggleHidden } from '@/app/admin/catalogo/actions'
import type { Experience } from '@/lib/data'

/**
 * El catálogo en el panel.
 *
 * Una fila por experiencia, en el orden en que salen en la portada. Las
 * flechas cambian ese orden; el ojo la saca o la devuelve al público; el
 * lápiz abre la ficha completa.
 *
 * Son formularios normales con acciones de servidor, sin JavaScript
 * propio: cada clic recarga con el cambio ya guardado. En una herramienta
 * que se usa desde el celular y con mala señal eso vale más que una
 * interfaz que se actualiza sola.
 */

const BOOKING_LABEL: Record<string, string> = {
  online: 'En línea',
  quote: 'A cotizar',
}

export function CatalogTable({
  experiences,
  source,
  saved,
  error,
}: {
  /** Todas, incluidas las retiradas, en orden de posición. */
  experiences: Experience[]
  source: 'db' | 'code'
  /** Id de la que se acaba de guardar, para señalarla. */
  saved?: string
  /** Motivo por el que la última acción no se pudo hacer. */
  error?: string
}) {
  const iconButton =
    'grid h-8 w-8 place-items-center rounded-lg border border-line bg-white text-brand transition hover:bg-surface-mint disabled:opacity-40'

  return (
    <div className="grid gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-brand">Catálogo</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Las experiencias que se publican en el sitio. Lo que se guarda aquí se ve en la web en
            segundos: ya no hace falta desplegar para cambiar un precio o publicar un tour.
          </p>
        </div>
        <Link
          href="/admin/catalogo/nueva"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-dark"
        >
          <Plus size={16} />
          Nueva experiencia
        </Link>
      </header>

      {source === 'code' && (
        <p role="alert" className="rounded-xl bg-gold-pale px-4 py-3 text-sm font-medium text-gold-ink">
          El sitio está sirviendo el catálogo del código, no el de la base de datos. O la tabla está
          vacía (falta sembrarla con <code>pnpm db:seed</code>) o la base no respondió. Lo que edites
          aquí no se verá hasta que eso se resuelva.
        </p>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-accent-soft px-4 py-3 text-sm font-semibold text-accent-deep">
          {error}
        </p>
      )}

      {saved && (
        <p role="status" className="rounded-xl bg-success-soft px-4 py-3 text-sm font-medium text-success-dark">
          Guardada «{saved}». Los cambios ya están en el sitio.
        </p>
      )}

      <div className="overflow-x-auto rounded-2xl bg-white shadow-card">
        <table className="w-full min-w-[56rem] text-left text-sm">
          <thead className="border-b border-line text-[11px] font-bold uppercase tracking-wider text-muted">
            <tr>
              <th className="px-4 py-3">Orden</th>
              <th className="px-4 py-3">Experiencia</th>
              <th className="px-4 py-3">Destino</th>
              <th className="px-4 py-3">Reserva</th>
              <th className="px-4 py-3">Precio</th>
              <th className="px-4 py-3">Estado</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {experiences.map((item, index) => (
              <tr key={item.id} className="border-b border-line-soft last:border-0 align-middle">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1">
                    <form action={moveExperience}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className={iconButton} aria-label={`Subir ${item.title}`} disabled={index === 0}>
                        <ArrowUp size={14} />
                      </button>
                    </form>
                    <form action={moveExperience}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button
                        type="submit"
                        className={iconButton}
                        aria-label={`Bajar ${item.title}`}
                        disabled={index === experiences.length - 1}
                      >
                        <ArrowDown size={14} />
                      </button>
                    </form>
                  </div>
                </td>

                <td className="px-4 py-3">
                  <Link href={`/admin/catalogo/${item.id}`} className="font-semibold text-brand hover:text-accent">
                    {item.title}
                  </Link>
                  <span className="mt-0.5 block text-xs text-muted">{item.id}</span>
                </td>

                <td className="px-4 py-3 text-muted">{item.destination}</td>
                <td className="px-4 py-3 text-muted">{BOOKING_LABEL[item.booking] ?? item.booking}</td>
                <td className="px-4 py-3 font-semibold text-brand">
                  {item.priceUsd === null ? <span className="font-normal text-muted">A consultar</span> : `$${item.priceUsd}`}
                </td>

                <td className="px-4 py-3">
                  {item.hidden ? (
                    <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-bold text-accent-deep">Retirada</span>
                  ) : (
                    <span className="rounded-full bg-success-soft px-2.5 py-1 text-xs font-bold text-success-dark">Publicada</span>
                  )}
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <Link href={`/admin/catalogo/${item.id}`} className={iconButton} aria-label={`Editar ${item.title}`}>
                      <Pencil size={14} />
                    </Link>
                    <form action={toggleHidden}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className={iconButton}
                        aria-label={item.hidden ? `Publicar ${item.title}` : `Retirar ${item.title}`}
                      >
                        {item.hidden ? <Eye size={14} /> : <EyeOff size={14} />}
                      </button>
                    </form>
                    <form action={deleteExperience}>
                      <input type="hidden" name="id" value={item.id} />
                      <button
                        type="submit"
                        className={`${iconButton} text-accent-deep hover:bg-accent-soft`}
                        aria-label={`Borrar ${item.title}`}
                      >
                        <Trash2 size={14} />
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="text-xs leading-relaxed text-muted">
        «Retirar» esconde la experiencia del sitio pero conserva su ficha y su historial: es lo que
        hay que usar cuando ya hubo reservas. Borrar solo está permitido mientras nadie la haya
        reservado nunca.
      </p>
    </div>
  )
}
