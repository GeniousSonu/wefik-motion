'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { demos } from '@/catalog/demos'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'

export function ComponentCard({ name, title, description, defaults }: { name: string; title: string; description: string; defaults: Record<string, unknown> }) {
  const stage = useRef<HTMLDivElement>(null)
  // A card mounts just before it scrolls in and then stays: each part pauses its own loop off screen, which is cheaper than rebuilding it.
  const visible = useNearOnce(stage)
  const Demo = demos[name]

  return (
    <article className="relative rounded-xl border border-border bg-surface p-2 transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the component, not a control: the link below is the only target. */}
      <div ref={stage} inert aria-hidden="true" className="stage-glow grid h-52 place-items-center overflow-hidden rounded-lg border border-border bg-code p-4">
        {visible && <Demo {...defaults} />}
      </div>
      <div className="px-2 pt-3 pb-2">
        <h3 className="font-semibold">
          <Link href={`/components/${name}`} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
    </article>
  )
}
