'use server'

import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/db'
import { getAdmin } from '@/lib/admin/session'
import { SERVICE_FEES, currentMonthSv, feeMonths, isMonth, isServiceFeeConcept } from '@/lib/admin/service-fees'

/**
 * Marcar o desmarcar una cuota del sitio como pagada.
 *
 * Cada acción vuelve a comprobar el rol ADMIN contra la base: que el botón
 * solo se pinte en /admin no protege nada, una acción de servidor se puede
 * llamar a mano. También se valida que el mes exista en el calendario y que
 * el concepto sea uno de los conocidos antes de tocar la base.
 */

function parse(formData: FormData) {
  const month = formData.get('month')
  const concept = formData.get('concept')
  if (!isMonth(month) || !isServiceFeeConcept(concept)) return null
  if (!feeMonths(currentMonthSv()).includes(month)) return null
  return { month, concept }
}

export async function markFeePaid(formData: FormData) {
  const admin = await getAdmin()
  if (!admin) throw new Error('No autorizado')
  const input = parse(formData)
  if (!input) throw new Error('Cuota no válida')

  const fee = SERVICE_FEES.find((item) => item.concept === input.concept)!
  await prisma.serviceFeePayment.upsert({
    where: { month_concept: { month: input.month, concept: input.concept } },
    create: { month: input.month, concept: input.concept, amountCents: fee.amountCents, markedBy: admin.email },
    update: {},
  })
  revalidatePath('/admin/pagos')
}

export async function unmarkFeePaid(formData: FormData) {
  const admin = await getAdmin()
  if (!admin) throw new Error('No autorizado')
  const input = parse(formData)
  if (!input) throw new Error('Cuota no válida')

  await prisma.serviceFeePayment.deleteMany({ where: { month: input.month, concept: input.concept } })
  revalidatePath('/admin/pagos')
}
