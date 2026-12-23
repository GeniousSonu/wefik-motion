'use client'

import { useRef, type ReactNode } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-timeline { position: relative; }
.wefik-timeline-track {
  position: absolute; left: var(--dot-cx, 7px); top: 0; bottom: 0; width: 2px;
  background: color-mix(in srgb, currentColor 10%, transparent);
  transform-origin: top;
}
.wefik-timeline-fill {
  position: absolute; left: var(--dot-cx, 7px); top: 0; width: 2px;
  background: currentColor; height: 0%;
  transition: height 1.6s cubic-bezier(0.25, 1, 0.5, 1);
  transform-origin: top;
}
.wefik-timeline[data-on="true"] .wefik-timeline-fill { height: 100%; }
.wefik-timeline-item { display: flex; gap: 20px; padding-bottom: 32px; position: relative; }
.wefik-timeline-item:last-child { padding-bottom: 0; }
.wefik-timeline-dot { flex: none; width: 16px; height: 16px; border-radius: 50%; border: 2px solid currentColor; background: var(--dot-bg, #fff); position: relative; z-index: 1; margin-top: 2px; }
.dark .wefik-timeline-dot { --dot-bg: #0a0a0a; }
.wefik-timeline-dot[data-active="true"] { background: currentColor; }
.wefik-timeline-date { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.75; margin-bottom: 4px; }
.wefik-timeline-title { font-size: 1rem; font-weight: 700; line-height: 1.2; }
.wefik-timeline-body { font-size: 0.875rem; line-height: 1.6; opacity: 0.65; margin-top: 6px; }
@media (prefers-reduced-motion: reduce) { .wefik-timeline-fill { transition: none; height: 100%; } }
`

export type TimelineEntry = {
  date: string
  title: string
  body?: ReactNode
  active?: boolean
}

export type TimelineListProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  items: TimelineEntry[]
}

/** A vertical history with a line that fills on scroll. */
export function TimelineList({ items, className, style, ...props }: TimelineListProps) {
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root, { margin: '-10% 0px' })

  return (
    <>
      <style href="wefik-timeline-list" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="timeline-list"
        data-on={onScreen}
        className={cn('wefik-timeline', className)}
        style={style}
      >
        <div className="wefik-timeline-track" aria-hidden="true" />
        <div className="wefik-timeline-fill" aria-hidden="true" />
        {items.map((item, i) => (
          <div key={i} className="wefik-timeline-item">
            <div className="wefik-timeline-dot" data-active={item.active} />
            <div className="pb-1">
              <div className="wefik-timeline-date">{item.date}</div>
              <div className="wefik-timeline-title">{item.title}</div>
              {item.body && <div className="wefik-timeline-body">{item.body}</div>}
            </div>
          </div>
        ))}
      </div>
    </>
  )
}
