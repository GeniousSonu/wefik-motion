import type { Metadata } from 'next'
import { catalog } from '@/catalog/index'
import { CardGrid } from '@/components/docs/CardGrid'

export const metadata: Metadata = { title: 'Background effects' }

export default function BackgroundsPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:px-8">
      <h1 className="font-display text-5xl font-extrabold uppercase">Background effects</h1>
      <p className="text-muted">Effects that sit behind your content without blocking it.</p>
      <CardGrid items={catalog.filter((item) => item.category === 'backgrounds')} />
    </main>
  )
}
