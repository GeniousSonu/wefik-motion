'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-iso-plate { transition: translate 0.6s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.3s, border-color 0.3s; }
.wefik-iso-tag { transition: translate 0.6s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s; }
@media (prefers-reduced-motion: reduce) { .wefik-iso-plate, .wefik-iso-tag { transition: none; } }
`

export interface StackLayer {
  title: string
  /** A line about it, shown when it is picked. */
  text?: string
  /** What is drawn on the plate itself. */
  face?: React.ReactNode
}

export type IsometricStackProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** From the top of the stack to the bottom. */
  layers: StackLayer[]
  /** Pixels between plates at rest. */
  spread?: number
  /** Extra pixels that open up above and below the picked one. */
  lift?: number
  /** Edge of a plate in pixels. */
  size?: number
  defaultPicked?: number | null
  /** Colour of the picked plate, as a CSS colour. */
  accent?: string
  /** Colour of the other plates. White, or near black in dark mode, when left out. */
  plate?: string
}

/** Plates in true isometric projection. Pointing at one, or tabbing to its name, opens the stack around it. */
export function IsometricStack({ layers, spread = 44, lift = 34, size = 190, defaultPicked = null, accent, plate, className, style, ...props }: IsometricStackProps) {
  const [picked, setPicked] = useState<number | null>(defaultPicked)
  const last = layers.length - 1
  // Up the page is negative. Everything above the picked plate rises, everything below it sinks.
  const heightOf = (index: number) => (index - last / 2) * spread + (picked === null || picked === index ? 0 : index < picked ? -lift : lift)
  const width = size * 1.2247
  return (
    <div {...props} data-slot="isometric-stack" className={cn('flex w-full max-w-2xl flex-wrap items-center justify-center gap-x-10 gap-y-4', className)} style={{ ...(accent && { '--iso-accent': accent }), ...(plate && { '--iso-plate': plate }), ...style } as React.CSSProperties}>
      <style href="wefik-isometric-stack" precedence="default">{css}</style>
      <div aria-hidden="true" className="relative shrink-0" style={{ width, height: size * 0.707 + last * spread + lift * 2 }}>
        {layers.map((layer, index) => (
          <div
            key={layer.title}
            onPointerEnter={(event) => event.pointerType === 'mouse' && setPicked(index)}
            onClick={() => setPicked(index)}
            data-picked={picked === index || undefined}
            className="wefik-iso-plate absolute top-1/2 left-1/2 rounded-[10%] border border-current/30 bg-(--iso-plate,#fff) opacity-90 shadow-[6px_6px_0_rgb(0_0_0/0.08)] data-picked:border-transparent data-picked:bg-(--iso-accent,#a3e635) data-picked:text-neutral-950 data-picked:opacity-100 dark:bg-(--iso-plate,#18181b)"
            style={{ width: size, height: size, margin: -size / 2, translate: `0 ${heightOf(index)}px`, zIndex: layers.length - index, transform: 'scaleY(0.5774) rotate(45deg) scale(0.866)' }}
          >
            {layer.face}
          </div>
        ))}
      </div>
      <ol className="min-w-48 flex-1 space-y-1" onPointerLeave={() => setPicked(defaultPicked)}>
        {layers.map((layer, index) => (
          <li key={layer.title}>
            <button
              type="button"
              aria-pressed={picked === index}
              onPointerEnter={(event) => event.pointerType === 'mouse' && setPicked(index)}
              onFocus={() => setPicked(index)}
              onClick={() => setPicked(index)}
              className="w-full rounded-lg px-3 py-2 text-left text-sm transition-colors aria-pressed:bg-current/10"
            >
              <span className="font-medium">{layer.title}</span>
              {layer.text && <span className="block opacity-75">{layer.text}</span>}
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
