'use client'

import { useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-imgacc { display: flex; align-items: stretch; gap: 4px; overflow: hidden; border-radius: var(--imgacc-radius, 12px); }
.wefik-imgacc[data-orientation="vertical"] { flex-direction: column; }
.wefik-imgacc-strip { position: relative; overflow: hidden; flex: var(--imgacc-flex, 1); transition: flex 0.55s cubic-bezier(0.22, 1, 0.36, 1); cursor: pointer; min-width: 0; min-height: 0; }
.wefik-imgacc-strip:focus-visible { outline: 2px solid white; outline-offset: -2px; z-index: 1; }
.wefik-imgacc-strip[data-active="true"] { flex: var(--imgacc-flex-active, 4); }
.wefik-imgacc-strip img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wefik-imgacc-caption { position: absolute; bottom: 0; left: 0; right: 0; padding: 10px 12px; background: linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 100%); color: white; transform: translateY(4px); opacity: 0; transition: opacity 0.35s ease, transform 0.35s ease; pointer-events: none; }
.wefik-imgacc-strip[data-active="true"] .wefik-imgacc-caption { opacity: 1; transform: none; }
.wefik-imgacc-caption-title { font-size: 0.85rem; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.wefik-imgacc-caption-sub { font-size: 0.72rem; opacity: 0.8; margin-top: 1px; }
@media (prefers-reduced-motion: reduce) { .wefik-imgacc-strip, .wefik-imgacc-caption { transition: none; } }
`

export type ImageAccordionItem = {
  /** URL of the image. */
  src: string
  alt: string
  /** Heading shown when the strip opens. */
  title?: string
  /** Small text under the heading. */
  subtitle?: string
}

export type ImageAccordionProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Images to display as strips. Three to six work well. */
  items: ImageAccordionItem[]
  /** Whether strips stack vertically instead of side by side. */
  orientation?: 'horizontal' | 'vertical'
  /** Height (horizontal) or width (vertical) of the whole accordion in px. */
  size?: number
  /** Corner radius in px. */
  radius?: number
  /** Flex weight of the resting strip (closed). */
  collapsedFlex?: number
  /** Flex weight of the active strip (open). */
  expandedFlex?: number
  /** Index of the strip open by default. */
  defaultOpen?: number
}

export function ImageAccordion({
  items,
  orientation = 'horizontal',
  size = 400,
  radius = 12,
  collapsedFlex = 1,
  expandedFlex = 4,
  defaultOpen = 0,
  className,
  style,
  ...props
}: ImageAccordionProps) {
  const [active, setActive] = useState(defaultOpen)

  const isH = orientation === 'horizontal'

  return (
    <>
      <style href="wefik-image-accordion" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="image-accordion"
        data-orientation={orientation}
        className={cn('wefik-imgacc', className)}
        style={{
          height: isH ? size : undefined,
          width: !isH ? size : undefined,
          '--imgacc-radius': `${radius}px`,
          '--imgacc-flex': String(collapsedFlex),
          '--imgacc-flex-active': String(expandedFlex),
          ...style,
        } as React.CSSProperties}
      >
        {items.map((item, index) => (
          <div
            key={index}
            role="button"
            aria-expanded={active === index}
            tabIndex={0}
            data-active={active === index}
            className="wefik-imgacc-strip"
            onClick={() => setActive(index)}
            onPointerEnter={() => setActive(index)}
            onFocus={() => setActive(index)}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setActive(index) } }}
          >
            <img src={item.src} alt={item.alt} draggable="false" />
            {(item.title || item.subtitle) && (
              <div className="wefik-imgacc-caption">
                {item.title && <p className="wefik-imgacc-caption-title">{item.title}</p>}
                {item.subtitle && <p className="wefik-imgacc-caption-sub">{item.subtitle}</p>}
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  )
}
