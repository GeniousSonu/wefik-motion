import type { ComponentMeta } from '@/catalog/types'
import { cardOf } from '@/lib/cards'
import { cardGrid, ComponentCard } from './ComponentCard'

export function CardGrid({ items, heading }: { items: ComponentMeta[]; heading?: 'h2' | 'h3' }) {
  return (
    <div className={cardGrid}>
      {items.map((item) => (
        <ComponentCard key={item.name} {...cardOf(item)} heading={heading} />
      ))}
    </div>
  )
}
