'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { getAdmin } from '@/lib/admin/session'
import { getCatalogData } from '@/lib/catalog/source'
import { seatsTaken } from '@/lib/availability'

/**
 * Abrir, cerrar y ajustar el cupo de una salida.
 *
 * Viven en lib/ y no junto a la página: ver lib/admin/catalog-actions.ts.
 *
 * Cada acción vuelve a comprobar el rol ADMIN contra la base: que el botón
 * solo se pinte en /admin no protege nada, una acción de servidor se puede
 * llamar a mano. También se valida que la experiencia exista y que la
 * fecha tenga forma de fecha antes de escribir.
 *
 * El cupo NUNCA se puede dejar por debajo de las plazas ya vendidas, y una
 * fecha con reservas vivas no se puede cerrar: eso dejaría clientes con
 * una entrada para una salida que la web ya considera inexistente. Si hace
 * falta cancelar una salida vendida, se hace reserva por reserva desde el
 * tablero, que avisa al cliente y devuelve el dinero.
 */

type Parsed = { experienceId: string; date: string }

async function parse(formData: FormData): Promise<Parsed | null> {
  const experienceId = String(formData.get('experienceId') ?? '')
  const date = String(formData.get('date') ?? '')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const { catalog } = await getCatalogData()
  if (!catalog.some((item) => item.id === experienceId)) return null
  return { experienceId, date }
}

async function requireAdminOrThrow() {
  const admin = await getAdmin()
  if (!admin) throw new Error('No autorizado')
  return admin
}

function refresh() {
  revalidatePath('/admin/disponibilidad')
}

/**
 * Vuelve al calendario con el motivo a la vista.
 *
 * Lanzar un Error no sirve: en producción Next oculta el mensaje y el
 * operador solo vería una página de error, sin enterarse de que la fecha
 * que intenta cerrar ya tiene gente apuntada.
 */
function back(experienceId: string, error: string): never {
  redirect(`/admin/disponibilidad?id=${encodeURIComponent(experienceId)}&error=${encodeURIComponent(error)}`)
}

/** Cierra una fecha: desaparece del calendario del checkout. */
export async function closeDate(formData: FormData) {
  await requireAdminOrThrow()
  const input = await parse(formData)
  if (!input) throw new Error('Salida no válida')

  const sold = await seatsTaken(prisma, input.experienceId, input.date)
  if (sold > 0) {
    back(
      input.experienceId,
      `El ${input.date} ya tiene ${sold} ${sold === 1 ? 'plaza vendida' : 'plazas vendidas'}: cancela esas reservas una a una desde el tablero antes de cerrar la fecha`,
    )
  }

  await prisma.availability.upsert({
    where: { experienceId_date: { experienceId: input.experienceId, date: input.date } },
    create: { experienceId: input.experienceId, date: input.date, closed: true },
    update: { closed: true },
  })
  refresh()
}

/** Vuelve a abrir una fecha cerrada. El cupo a mano, si lo había, se conserva. */
export async function openDate(formData: FormData) {
  await requireAdminOrThrow()
  const input = await parse(formData)
  if (!input) throw new Error('Salida no válida')

  await prisma.availability.upsert({
    where: { experienceId_date: { experienceId: input.experienceId, date: input.date } },
    create: { experienceId: input.experienceId, date: input.date, closed: false },
    update: { closed: false },
  })
  refresh()
}

/**
 * Fija un cupo distinto al del catálogo para una fecha. Un valor vacío
 * borra la excepción y devuelve la fecha al cupo normal.
 */
export async function setCapacity(formData: FormData) {
  await requireAdminOrThrow()
  const input = await parse(formData)
  if (!input) throw new Error('Salida no válida')

  const raw = String(formData.get('capacity') ?? '').trim()
  const { catalog } = await getCatalogData()
  const experience = catalog.find((item) => item.id === input.experienceId)!

  if (raw === '') {
    await prisma.availability.updateMany({
      where: { experienceId: input.experienceId, date: input.date },
      data: { capacity: null },
    })
    refresh()
    return
  }

  const capacity = Number(raw)
  if (!Number.isInteger(capacity) || capacity < 0 || capacity > experience.maxPeople) {
    back(input.experienceId, `El cupo debe ser un número entre 0 y ${experience.maxPeople}`)
  }

  const sold = await seatsTaken(prisma, input.experienceId, input.date)
  if (capacity < sold) {
    back(input.experienceId, `El ${input.date} ya tiene ${sold} plazas vendidas: el cupo no puede quedar por debajo`)
  }

  await prisma.availability.upsert({
    where: { experienceId_date: { experienceId: input.experienceId, date: input.date } },
    create: { experienceId: input.experienceId, date: input.date, capacity },
    update: { capacity },
  })
  refresh()
}

/** Quita la excepción por completo: la fecha vuelve a lo que dice el catálogo. */
export async function clearOverride(formData: FormData) {
  await requireAdminOrThrow()
  const input = await parse(formData)
  if (!input) throw new Error('Salida no válida')

  await prisma.availability.deleteMany({
    where: { experienceId: input.experienceId, date: input.date },
  })
  refresh()
}
