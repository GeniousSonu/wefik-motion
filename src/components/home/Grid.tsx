'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { componentHref } from '@/catalog/href'
import { demos } from '@/catalog/demos'
import { catalog } from '@/catalog/index'
import { PreviewBoundary } from '@/components/docs/PreviewBoundary'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'
import { Heading } from './Heading'

const featured = ['helix-loader', 'halftone-card', 'line-gears', 'light-lines', 'step-slider', 'glitch-text']
// These draw their own surface, so they take the whole tile.
const fills = ['halftone-card', 'light-lines']

function Tile({ name }: { name: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useNearOnce(stage)
  const item = catalog.find((entry) => entry.name === name)!
  const Demo = demos[name]

  return (
    <article className="relative overflow-hidden rounded-[1.25rem] border border-border bg-surface transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the component, not a control: the link below is the only target. */}
      <div ref={stage} inert aria-hidden="true" className={`grid h-56 grid-cols-[minmax(0,1fr)] overflow-hidden bg-code ${fills.includes(name) ? 'grid-rows-[minmax(0,1fr)]' : 'place-items-center p-4'}`}>
        {visible && (
          <PreviewBoundary>
            <Demo {...Object.fromEntries(item.controls.map((control) => [control.prop, control.default]))} />
          </PreviewBoundary>
        )}
      </div>
      <h3 className="px-4 py-3 text-sm font-medium">
        <Link href={componentHref(item)} className="after:absolute after:inset-0">
          {item.title}
        </Link>
      </h3>
    </article>
  )
}

export function Grid() {
  return (
    <section aria-label="Featured" className="space-y-12 py-20">
      <Heading lead="Move faster" tail={`with ${catalog.length} components.`}>
        Each one is its own install, and only what it depends on comes with it.
      </Heading>
      <div className="reveal grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((name) => (
          <Tile key={name} name={name} />
        ))}
      </div>
    </section>
  )
}
