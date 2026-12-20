'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { demos } from '@/catalog/demos'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'

export function ComponentCard({ name, href, title, description, defaults, playable = false }: { name: string; href: string; title: string; description: string; defaults: Record<string, unknown>; playable?: boolean }) {
  const stage = useRef<HTMLDivElement>(null)
  // A card mounts just before it scrolls in and then stays: each part pauses its own loop off screen, which is cheaper than rebuilding it.
  const visible = useNearOnce(stage)
  const Demo = demos[name]

  return (
    <article className="relative rounded-xl border border-border bg-surface p-2 transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the component, not a control: the link below is the only target. A playable one is lifted above that link so the pointer reaches it. */}
      <div
        ref={stage}
        {...(playable ? {} : { inert: true, 'aria-hidden': true })}
        className={`stage-glow grid h-52 place-items-center overflow-hidden rounded-lg border border-border bg-code ${playable ? 'relative z-10 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] p-0' : 'p-4'}`}
      >
        {visible && <Demo {...defaults} />}
      </div>
      <div className="px-2 pt-3 pb-2">
        <h3 className="font-semibold">
          <Link href={href} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
    </article>
  )
}
