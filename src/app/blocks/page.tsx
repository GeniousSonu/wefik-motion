import type { Metadata } from 'next'
import { ComingSoon } from '@/components/docs/ComingSoon'

export const metadata: Metadata = { title: 'Blocks' }

export default function BlocksPage() {
  return <ComingSoon title="Blocks">Whole page sections you can add with one command.</ComingSoon>
}
