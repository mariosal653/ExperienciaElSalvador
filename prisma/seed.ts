import { PrismaClient } from '@prisma/client'
import { SEED_REVIEWS } from '../lib/reviews/seed-data.ts'
import { experiences } from '../lib/data.ts'
import { experienceDetails } from '../lib/experience-details.ts'
import { experienceToRow } from '../lib/catalog/row.ts'

const prisma = new PrismaClient()

/**
 * Siembra el catálogo.
 *
 * lib/data.ts dejó de ser lo que ve el visitante y pasó a ser la SEMILLA:
 * el contenido con el que nace la tabla. Esto lo vuelca a la base.
 *
 * IDEMPOTENTE, y con una regla importante: lo que ya existe en la base NO
 * se pisa. Si alguien cambió un precio desde el panel, volver a sembrar no
 * puede devolverlo al valor del código; eso borraría trabajo real. Solo se
 * crean las experiencias que todavía no están.
 *
 * Para reescribir a la fuerza una fila desde el código —por ejemplo tras un
 * error de edición— hay que borrarla antes desde el panel o desde SQL.
 */
async function seedCatalog() {
  const before = await prisma.catalogExperience.count()

  for (const [index, experience] of experiences.entries()) {
    const { id, details, ...rest } = experienceToRow(experience, index, experienceDetails[experience.id])

    await prisma.catalogExperience.upsert({
      where: { id },
      update: {},
      create: { id, ...rest, details: details ?? undefined },
    })
  }

  const total = await prisma.catalogExperience.count()
  console.log(`Catálogo: ${total} experiencias en la base (${total - before} nuevas en esta pasada).`)
}

/**
 * Carga las opiniones de arranque.
 *
 * IDEMPOTENTE: `upsert` sobre un id fijo. Ejecutarlo diez veces deja las
 * mismas cuatro filas, así que no duplica nada aunque se llame en cada
 * despliegue.
 *
 * NO toca las opiniones reales de los usuarios: solo las suyas propias,
 * identificadas por esos ids.
 *
 * Las opiniones van marcadas con `isSeed: true` y sin usuario ni reserva:
 * nunca se hacen pasar por opiniones verificadas de clientes reales.
 */
async function main() {
  await seedCatalog()

  for (const review of SEED_REVIEWS) {
    await prisma.review.upsert({
      where: { id: review.id },
      // Se refresca el contenido por si se corrige un texto, pero no la fecha.
      update: {
        authorName: review.authorName,
        comment: review.comment,
        rating: review.rating,
        experienceTitle: review.experienceTitle,
      },
      create: {
        id: review.id,
        authorName: review.authorName,
        authorImage: null,
        experienceId: review.experienceId,
        experienceTitle: review.experienceTitle,
        rating: review.rating,
        comment: review.comment,
        createdAt: new Date(review.createdAt),
        verified: false,
        isSeed: true,
        published: true,
      },
    })
  }

  const seeds = await prisma.review.count({ where: { isSeed: true } })
  const real = await prisma.review.count({ where: { isSeed: false } })

  console.log(`Opiniones de arranque: ${seeds}. Opiniones reales: ${real}.`)
}

main()
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
