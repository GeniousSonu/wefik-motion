import Link from 'next/link'
import { Icon } from './icons'
import { Tooltip } from './Tooltip'
import { blocks } from '../../../catalog-blocks/index'

const box = 'grid size-8 place-items-center rounded-md border border-border'

/** A pair of arrows to the block before and after this one, like the pager on a component. */
export function BlockPager({ name }: { name: string }) {
  const at = blocks.findIndex((block) => block.name === name)
  const steps = [
    { word: 'Previous', block: blocks[at - 1], turn: 'rotate-90' },
    { word: 'Next', block: blocks[at + 1], turn: '-rotate-90' },
  ]
  return (
    <nav aria-label="Step through blocks" className="flex gap-1">
      {steps.map(({ word, block, turn }) =>
        block ? (
          <Tooltip key={word} label={block.title} side="top-end">
            <Link href={`/blocks/${block.name}`} aria-label={`${word}: ${block.title}`} className={`${box} text-muted transition-colors hover:bg-raised hover:text-fg`}>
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
