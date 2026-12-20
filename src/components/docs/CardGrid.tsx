import { componentHref } from '@/catalog/href'
import type { ComponentMeta } from '@/catalog/types'
import { ComponentCard } from './ComponentCard'

export function CardGrid({ items }: { items: ComponentMeta[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {items.map((item) => (
        <ComponentCard
          href={componentHref(item)}
          key={item.name}
          name={item.name}
          title={item.title}
          description={item.description}
          playable={item.playable}
          defaults={Object.fromEntries(item.controls.map((control) => [control.prop, control.default]))}
        />
      ))}
    </div>
  )
}
