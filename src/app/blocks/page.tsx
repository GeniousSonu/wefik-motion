import type { Metadata } from 'next'
import { BlockCard } from '@/components/docs/BlockCard'
import { blocks } from '../../../catalog-blocks/index'

export const metadata: Metadata = { title: 'Blocks' }

export default function BlocksPage() {
  return (
    <main className="mx-auto max-w-6xl space-y-8 px-4 py-10 md:px-8">
      <h1 className="font-display text-5xl font-extrabold uppercase">Blocks</h1>
      <p className="text-muted">Whole page sections you can add with one command.</p>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {blocks.map((block) => (
          <BlockCard key={block.name} name={block.name} title={block.title} description={block.description} />
        ))}
      </div>
    </main>
  )
}
