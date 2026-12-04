import type { Metadata } from 'next'
import { TransfersRoute, transfersMetadata } from '@/app/_pages/transfers'

/** Traslados al aeropuerto en ES. La página está en app/_pages/transfers.tsx. */

export const metadata: Metadata = transfersMetadata('ES')

export default function Page() {
  return <TransfersRoute locale="ES" />
}
