'use client'

import { useEffect, useRef, useState } from 'react'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'

const css = `
.wefik-qwall { overflow: hidden; display: flex; gap: 16px; }
.wefik-qwall-col { display: flex; flex-direction: column; gap: 16px; min-width: 0; flex: 1; }
.wefik-qwall-col-inner { display: flex; flex-direction: column; gap: 16px; animation: wefik-qwall-scroll var(--dur, 30s) linear infinite; }
.wefik-qwall[data-paused="true"] .wefik-qwall-col-inner,
.wefik-qwall-col:hover .wefik-qwall-col-inner,
.wefik-qwall-col:focus-within .wefik-qwall-col-inner { animation-play-state: paused; }
.wefik-qwall[data-offscreen="true"] .wefik-qwall-col-inner { animation-play-state: paused; }
@keyframes wefik-qwall-scroll { 0% { transform: translateY(0); } 100% { transform: translateY(calc(-100% - 16px)); } }
.wefik-qwall-quote { border-radius: 16px; padding: 20px; background: color-mix(in srgb, currentColor 5%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 8%, transparent); flex: none; }
.wefik-qwall-text { font-size: 0.9375rem; line-height: 1.6; margin-bottom: 14px; }
.wefik-qwall-author { display: flex; align-items: center; gap: 10px; }
.wefik-qwall-avatar { width: 32px; height: 32px; border-radius: 50%; background: color-mix(in srgb, currentColor 12%, transparent); flex: none; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 700; }
.wefik-qwall-name { font-size: 0.8125rem; font-weight: 600; }
.wefik-qwall-role { font-size: 0.75rem; opacity: 0.75; }
/* Without the movement the wall is scrolled by hand, and needs each quote once. */
@media (prefers-reduced-motion: reduce) { .wefik-qwall { overflow-y: auto; } .wefik-qwall-col-inner { animation: none; } .wefik-qwall-col-inner[aria-hidden="true"] { display: none; } }
`

export type Quote = {
  text: string
  author: string
  role: string
  initials?: string
}

export type QuoteWallProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  quotes: Quote[]
  /** The most columns there can be. Fewer are shown when one would be narrower than 220 pixels. */
  columns?: number
  /** Height of the visible area in pixels. */
  height?: number
  /** Base animation duration in seconds; each column varies slightly. */
  baseDuration?: number
}

/** Columns of testimonials drifting at different speeds, paused on hover or focus. */
export function QuoteWall({ quotes, columns = 3, height = 480, baseDuration = 28, className, style, ...props }: QuoteWallProps) {
  const root = useRef<HTMLDivElement>(null)
  const onScreen = useOnScreen(root)

  const [fits, setFits] = useState(columns)
  useEffect(() => {
    const element = root.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(([entry]) => setFits(Math.max(1, Math.floor((entry.contentRect.width + 16) / 236))))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  const count = Math.min(columns, fits)
  const cols: Quote[][] = Array.from({ length: count }, () => [])
  quotes.forEach((q, i) => cols[i % count].push(q))

  return (
    <>
      <style href="wefik-quote-wall" precedence="default">{css}</style>
      <div
        {...props}
        ref={root}
        data-slot="quote-wall"
        data-paused={!onScreen || undefined}
        data-offscreen={!onScreen || undefined}
        className={cn('wefik-qwall', className)}
        style={{ height, ...style }}
      >
        {cols.map((col, ci) => {
          const dur = baseDuration + ci * 6
          return (
            <div key={ci} className="wefik-qwall-col">
              {/* Each copy moves up by its own height, so the next takes its place unseen. The third covers short columns. */}
              {[0, 1, 2].map((pass) => (
                <div
                  key={pass}
                  className="wefik-qwall-col-inner"
                  aria-hidden={pass > 0 || undefined}
                  style={{ '--dur': `${dur}s` } as React.CSSProperties}
                >
                  {col.map((q, qi) => (
                    <div key={qi} className="wefik-qwall-quote">
                      <p className="wefik-qwall-text">&#8220;{q.text}&#8221;</p>
                      <div className="wefik-qwall-author">
                        <div className="wefik-qwall-avatar" aria-hidden="true">
                          {q.initials ?? q.author.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                        </div>
                        <div>
                          <div className="wefik-qwall-name">{q.author}</div>
                          <div className="wefik-qwall-role">{q.role}</div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )
        })}
      </div>
    </>
  )
}
