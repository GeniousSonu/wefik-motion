'use client'

import Link from 'next/link'
import { useRef } from 'react'
import { demos } from '@/catalog/demos'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'

/** A large rounded card holding the real component, with its name and line below. */
export function Showcase({ name, title, description, defaults, className = '' }: { name: string; title: string; description: string; defaults: Record<string, unknown>; className?: string }) {
  const stage = useRef<HTMLDivElement>(null)
  // The card mounts just before it scrolls in and then stays: each part pauses its own loop off screen.
  const visible = useNearOnce(stage)
  const Demo = demos[name]

  return (
    <article className={`reveal group relative flex flex-col gap-4 ${className}`}>
      <div ref={stage} inert aria-hidden="true" className="stage-glow grid min-h-72 flex-1 place-items-center overflow-hidden rounded-3xl border border-border bg-code p-6 transition-colors group-hover:border-muted lg:min-h-96">
        {visible && <Demo {...defaults} />}
      </div>
      <div className="px-1">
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
