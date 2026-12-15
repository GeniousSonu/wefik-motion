import type { Metadata } from 'next'
import Link from 'next/link'
import { categoryLabels } from '@/catalog/categories'
import { catalog } from '@/catalog/index'
import { CardGrid } from '@/components/docs/CardGrid'

export const metadata: Metadata = { title: 'Components' }

export default function ComponentsPage() {
  const categories = [...new Set(catalog.map((item) => item.category))]
  return (
    <main className="mx-auto max-w-5xl space-y-12 px-4 py-10 md:px-8">
      <h1 className="font-display text-5xl font-extrabold uppercase">Components</h1>
      {categories.map((category) => (
        <section key={category} className="space-y-4">
          <h2 className="font-display text-2xl font-bold uppercase">
            <Link href={`/components/category/${category}`} className="hover:text-accent">
              {categoryLabels[category]}
            </Link>
          </h2>
          <CardGrid items={catalog.filter((item) => item.category === category)} />
        </section>
      ))}
    </main>
  )
}
