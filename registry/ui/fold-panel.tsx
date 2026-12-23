'use client'

import { useId, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-fold { perspective: 1400px; }
.wefik-fold-leaf { display: grid; grid-template-rows: 0fr; transition: grid-template-rows var(--fold-time) cubic-bezier(0.45, 0, 0.2, 1); }
.wefik-fold-leaf[data-open="true"] { grid-template-rows: 1fr; }
.wefik-fold-paper { min-height: 0; overflow: clip; overflow-clip-margin: 0; position: relative; transform-origin: top; transform: rotateX(var(--fold-angle)); transition: transform var(--fold-time) cubic-bezier(0.45, 0, 0.2, 1), visibility var(--fold-time); visibility: hidden; }
.wefik-fold-leaf[data-open="true"] > .wefik-fold-paper { transform: none; visibility: visible; }
.wefik-fold-paper::after { content: ''; position: absolute; inset: 0; pointer-events: none; background: linear-gradient(rgb(0 0 0 / 0.5), rgb(0 0 0 / 0.12)); opacity: 1; transition: opacity var(--fold-time) ease-out; }
.wefik-fold-leaf[data-open="true"] > .wefik-fold-paper::after { opacity: 0; }
@media (prefers-reduced-motion: reduce) { .wefik-fold-leaf, .wefik-fold-paper, .wefik-fold-paper::after { transition: none; } }
`

export type FoldPanelProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The part that is always seen. Pressing it opens the rest. */
  cover: React.ReactNode
  /** Each entry is one fold of the paper, opened in turn from the top. */
  folds: React.ReactNode[]
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Seconds one fold takes. */
  duration?: number
  /** Seconds between folds. */
  stagger?: number
  /** Colour of the paper, as a CSS colour. */
  paper?: string
}

export function FoldPanel({ cover, folds, open, defaultOpen = false, onOpenChange, duration = 0.55, stagger = 0.22, paper, className, style, ...props }: FoldPanelProps) {
  const id = useId()
  const [own, setOwn] = useState(defaultOpen)
  const shown = open ?? own
  return (
    <div {...props} data-slot="fold-panel" className={cn('wefik-fold w-full max-w-sm drop-shadow-lg', className)} style={{ '--fold-time': `${duration}s`, ...style } as React.CSSProperties}>
      <style href="wefik-fold-panel" precedence="default">{css}</style>
      <button
        type="button"
        aria-expanded={shown}
        aria-controls={id}
        onClick={() => {
          setOwn(!shown)
          onOpenChange?.(!shown)
        }}
        className="relative z-10 block w-full bg-(--paper,#fdfcf9) text-left text-neutral-900 outline-offset-4"
        style={{ '--paper': paper } as React.CSSProperties}
      >
        {cover}
      </button>
      <div id={id}>
        {folds.map((fold, index) => {
          // Opens from the top and closes from the bottom, as paper has to.
          const delay = `${(shown ? index : folds.length - 1 - index) * stagger}s`
          return (
            <div key={index} className="wefik-fold-leaf" data-open={shown} style={{ transitionDelay: delay, '--fold-angle': index % 2 ? '100deg' : '-100deg' } as React.CSSProperties}>
              <div className="wefik-fold-paper bg-(--paper,#fdfcf9) text-neutral-900" style={{ transitionDelay: delay, '--paper': paper } as React.CSSProperties}>
                {/* The crease. */}
                <div aria-hidden="true" className="h-px bg-black/10" />
                {fold}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
