'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useNearOnce } from '@/hooks/wefik/use-on-screen'

/** A block on the Blocks page, pictured live: its preview at desktop size, scaled down to the card. */
export function BlockCard({ name, href, title, description }: { name: string; href: string; title: string; description: string }) {
  const stage = useRef<HTMLDivElement>(null)
  const visible = useNearOnce(stage)
  const [room, setRoom] = useState(0)

  useEffect(() => {
    const element = stage.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const sizes = new ResizeObserver(() => setRoom(element.clientWidth))
    sizes.observe(element)
    return () => sizes.disconnect()
  }, [])

  return (
    <article className="relative min-w-0 rounded-xl border border-border bg-surface p-2 transition-colors focus-within:border-muted hover:border-muted">
      {/* A picture of the block, not a control: the link below is the only target. */}
      <div ref={stage} inert aria-hidden="true" className="aspect-[16/10] overflow-hidden rounded-lg border border-border bg-code">
        {visible && <iframe title={`${title} picture`} src={`/preview/${name}`} tabIndex={-1} className="pointer-events-none block h-[800px] w-[1280px] origin-top-left border-0" style={{ transform: `scale(${(room || 320) / 1280})` }} />}
      </div>
      <div className="px-2 pt-3 pb-2">
        <h2 className="font-semibold">
          <Link href={href} className="after:absolute after:inset-0">
            {title}
          </Link>
        </h2>
        <p className="mt-1 text-sm text-muted">{description}</p>
      </div>
    </article>
  )
}
