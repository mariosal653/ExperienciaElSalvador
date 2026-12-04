'use server'

import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { getAdmin } from '@/lib/admin/session'
import { revalidateCatalog } from '@/lib/catalog/revalidate'
import { readCatalogForm, readDetailsForm } from '@/lib/admin/catalog-form'

/**
 * Alta, edición y baja de experiencias.
 *
 * Viven en lib/ y no junto a la página porque el árbol de rutas está
 * partido en grupos por idioma (app/(en)/…): importarlas desde ahí metería
 * el nombre del grupo en la ruta de importación de los componentes, que no
 * tienen por qué saber nada de eso.
 *
 * Cada acción comprueba el rol ADMIN contra la base: que el formulario
 * solo se pinte en /admin no protege nada, una acción de servidor se puede
 * llamar a mano.
 *
 * Después de cada escritura se llama a `revalidateCatalog()`. Esa línea es
 * la que convierte «editar un tour» en algo que se ve en el sitio en
 * segundos: sin ella habría que desplegar, que es justo lo que se quería
 * quitar de en medio.
 */

export type SaveState = { error?: string }

/**
 * Vuelve al listado con el motivo a la vista.
 *
 * Lanzar un Error no sirve: en producción Next oculta el mensaje y el
 * operador solo ve una página de error genérica, sin saber que lo que pasa
 * es que esa experiencia tiene reservas. El motivo viaja en la URL y la
 * página lo pinta.
 */
function back(error: string): never {
  redirect(`/admin/catalogo?error=${encodeURIComponent(error)}`)
}

async function requireAdminOrThrow() {
  const admin = await getAdmin()
  if (!admin) throw new Error('No autorizado')
  return admin
}

function refresh() {
  revalidateCatalog()
  revalidatePath('/admin/catalogo')
}

export async function saveExperience(_prev: SaveState, formData: FormData): Promise<SaveState> {
  await requireAdminOrThrow()

  const parsed = readCatalogForm(formData)
  if (!parsed.success) {
    // El primer mensaje basta: el formulario es largo, pero los errores
    // casi siempre vienen de uno solo y de a poco se corrigen todos.
    return { error: parsed.error.issues[0]?.message ?? 'Revisa los campos marcados' }
  }

  const input = parsed.data
  const details = readDetailsForm(formData)
  const creating = formData.get('mode') === 'create'

  // Una experiencia «online» sin precio no se podría pagar: el checkout la
  // rechazaría y el visitante vería una ficha que no lleva a ningún sitio.
  if (input.booking === 'online' && input.priceUsd === null) {
    return { error: 'Una experiencia que se reserva en línea necesita precio por persona' }
  }

  // La etiqueta dorada necesita los dos idiomas o ninguno.
  if ((input.tagEs === '') !== (input.tagEn === '')) {
    return { error: 'La etiqueta va en los dos idiomas, o en ninguno' }
  }

  const data = {
    title: input.title,
    nameEs: input.nameEs,
    nameEn: input.nameEn,
    destination: input.destination,
    category: input.category,
    booking: input.booking,
    priceUsd: input.priceUsd,
    durationHours: input.durationHours,
    maxPeople: input.maxPeople,
    weekdays: input.weekdays,
    image: input.image,
    imageAltEs: input.imageAltEs,
    imageAltEn: input.imageAltEn,
    tagEs: input.tagEs === '' ? null : input.tagEs,
    tagEn: input.tagEn === '' ? null : input.tagEn,
    descriptionEs: input.descriptionEs,
    descriptionEn: input.descriptionEn,
    highlightsEs: input.highlightsEs,
    highlightsEn: input.highlightsEn,
    hidden: input.hidden,
    transportIncluded: input.transportIncluded,
    replacedBy: input.replacedBy,
    position: input.position,
    details: details ?? undefined,
  }

  if (creating) {
    const existing = await prisma.catalogExperience.findUnique({ where: { id: input.id } })
    if (existing) return { error: `Ya existe una experiencia con el identificador «${input.id}»` }
    await prisma.catalogExperience.create({ data: { id: input.id, ...data } })
  } else {
    await prisma.catalogExperience.update({ where: { id: input.id }, data })
  }

  refresh()
  redirect(`/admin/catalogo?guardada=${encodeURIComponent(input.id)}`)
}

/** Sacar o devolver una experiencia al catálogo público. */
export async function toggleHidden(formData: FormData) {
  await requireAdminOrThrow()
  const id = String(formData.get('id') ?? '')
  const row = await prisma.catalogExperience.findUnique({ where: { id }, select: { hidden: true } })
  if (!row) back('Esa experiencia ya no existe')

  await prisma.catalogExperience.update({ where: { id }, data: { hidden: !row.hidden } })
  refresh()
}

/**
 * Subir o bajar una experiencia en el orden «Recomendadas».
 *
 * Se intercambia la posición con la vecina en vez de renumerar la lista
 * entera: dos filas tocadas por clic, y el orden del resto no se mueve.
 */
export async function moveExperience(formData: FormData) {
  await requireAdminOrThrow()
  const id = String(formData.get('id') ?? '')
  const direction = formData.get('direction') === 'up' ? 'up' : 'down'

  const current = await prisma.catalogExperience.findUnique({ where: { id }, select: { id: true, position: true } })
  if (!current) back('Esa experiencia ya no existe')

  const neighbour = await prisma.catalogExperience.findFirst({
    where: direction === 'up' ? { position: { lt: current.position } } : { position: { gt: current.position } },
    orderBy: { position: direction === 'up' ? 'desc' : 'asc' },
    select: { id: true, position: true },
  })
  if (!neighbour) return

  await prisma.$transaction([
    prisma.catalogExperience.update({ where: { id: current.id }, data: { position: neighbour.position } }),
    prisma.catalogExperience.update({ where: { id: neighbour.id }, data: { position: current.position } }),
  ])
  refresh()
}

/**
 * Borrar del todo.
 *
 * Solo si NADIE la ha reservado nunca. Con reservas de por medio, borrarla
 * dejaría el panel y el área de cliente nombrando una experiencia que ya no
 * existe: para eso está «Retirar del catálogo», que la esconde del público
 * y conserva el historial.
 */
export async function deleteExperience(formData: FormData) {
  await requireAdminOrThrow()
  const id = String(formData.get('id') ?? '')

  const bookings = await prisma.booking.count({ where: { experienceId: id } })
  if (bookings > 0) {
    back(
      `«${id}» tiene ${bookings} ${bookings === 1 ? 'reserva' : 'reservas'}: retírala del catálogo en vez de borrarla, así se conserva el historial`,
    )
  }

  await prisma.catalogExperience.deleteMany({ where: { id } })
  await prisma.availability.deleteMany({ where: { experienceId: id } })
  refresh()
  redirect('/admin/catalogo?borrada=1')
}
