import type { Metadata } from 'next'
import { TransfersRoute, transfersMetadata } from '@/app/_pages/transfers'

/** Traslados al aeropuerto en EN. La página está en app/_pages/transfers.tsx. */

export const metadata: Metadata = transfersMetadata('EN')

export default function Page() {
  return <TransfersRoute locale="EN" />
}
