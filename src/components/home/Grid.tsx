'use client'

import Link from 'next/link'
import { useRef, ViewTransition } from 'react'
import { demos } from '@/catalog/demos'
import { PreviewBoundary } from '@/components/docs/PreviewBoundary'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import type { CardItem } from '@/components/docs/ComponentCard'
import { Heading } from './Heading'

// These draw their own surface, so they take the whole tile.
const fills = ['halftone-card', 'light-lines']

function Tile({ name, href, title, defaults }: CardItem) {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useNearOnce(stage)
  const Demo = demos[name]

  return (
    <article className="relative overflow-hidden rounded-[1.25rem] border border-border bg-surface transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the component, not a control: the link below is the only target. */}
      <ViewTransition name={`stage-${name}`} share="grow" default="none">
      <div ref={stage} inert aria-hidden="true" className={`@container preview-stage grid h-56 grid-cols-[minmax(0,1fr)] overflow-hidden bg-code ${fills.includes(name) ? 'grid-rows-[minmax(0,1fr)]' : 'place-items-center p-4'}`}>
        {visible && (
          <PreviewBoundary>
            <Demo {...defaults} />
          </PreviewBoundary>
        )}
      </div>
      </ViewTransition>
      <h3 className="px-4 py-3 text-sm font-medium">
        <Link href={href} className="after:absolute after:inset-0">
          {title}
        </Link>
      </h3>
    </article>
  )
}

export function Grid({ items, count }: { items: CardItem[]; count: number }) {
  return (
    <section aria-label="Featured" className="space-y-12 py-20">
      <Heading lead="Move faster" tail={`with ${count} components.`}>
        Each one is its own install, and only what it depends on comes with it.
      </Heading>
      <div className="reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <Tile key={item.name} {...item} />
        ))}
      </div>
    </section>
  )
}
