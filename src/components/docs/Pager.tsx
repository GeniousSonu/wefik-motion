import Link from 'next/link'
import { componentHref } from '@/catalog/href'
import { catalog } from '@/catalog/index'
import { Icon } from './icons'
import { Tooltip } from './Tooltip'

/**
 * Steps to the component before or after this one in its category, in the sidebar's order.
 * `compact` is a pair of arrows for the top of the page; the other form names each neighbour.
 */
export function Pager({ name, compact = false }: { name: string; compact?: boolean }) {
  const category = catalog.find((item) => item.name === name)?.category
  const siblings = catalog.filter((item) => item.category === category)
  if (siblings.length < 2) return null
  const at = siblings.findIndex((item) => item.name === name)
  const steps = [
    { word: 'Previous', item: siblings[at - 1], turn: 'rotate-90' },
    { word: 'Next', item: siblings[at + 1], turn: '-rotate-90' },
  ] as const

  if (compact) {
    const box = 'grid size-8 place-items-center rounded-md border border-border'
    return (
      <nav aria-label="Step through components" className="flex gap-1">
        {steps.map(({ word, item, turn }) =>
          item ? (
            <Tooltip key={word} label={item.title} side="top-end">
              <Link href={componentHref(item)} aria-label={`${word}: ${item.title}`} className={`${box} text-muted transition-colors hover:bg-raised hover:text-fg`}>
                <Icon name="chevron" className={`size-4 ${turn}`} />
              </Link>
            </Tooltip>
          ) : (
            // Holds the place at either end, so the other arrow does not move under the pointer.
            <span key={word} aria-hidden="true" className={`${box} text-muted opacity-30`}>
              <Icon name="chevron" className={`size-4 ${turn}`} />
            </span>
          ),
        )}
      </nav>
    )
  }

  return (
    <nav aria-label="More in this category" className="grid gap-3 sm:grid-cols-2">
      {steps.map(({ word, item }) =>
        item ? (
          <Link
            key={word}
            href={componentHref(item)}
            className={`rounded-xl border border-border px-4 py-3 transition-colors hover:bg-raised ${word === 'Next' ? 'text-right sm:col-start-2' : ''}`}
          >
            <span className="block text-xs text-muted">{word}</span>
            <span className="font-medium">{item.title}</span>
          </Link>
        ) : null,
      )}
    </nav>
  )
}
