import type { ComponentMeta } from '@/catalog/types'
import { cardOf } from '@/lib/cards'
import { cardGrid, ComponentCard } from './ComponentCard'

export function CardGrid({ items, heading, grows }: { items: ComponentMeta[]; heading?: 'h2' | 'h3'; grows?: boolean }) {
  return (
    <div className={cardGrid}>
      {items.map((item) => (
        <ComponentCard key={item.name} {...cardOf(item)} heading={heading} grows={grows} />
      ))}
    </div>
  )
}
