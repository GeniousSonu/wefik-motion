'use client'

import { useRef, useState } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { cn } from '@/lib/utils'

const css = `
.wefik-hrlist { position: relative; list-style: none; padding: 0; margin: 0; }
.wefik-hrlist-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 4px; border-bottom: 1px solid rgba(128,128,128,0.15); cursor: default; transition: color 0.2s ease; }
.wefik-hrlist-item:first-child { border-top: 1px solid rgba(128,128,128,0.15); }
.wefik-hrlist-name { font-size: var(--hrlist-size, 1.1rem); font-weight: 600; }
.wefik-hrlist-meta { font-size: 0.8rem; opacity: 0.75; }
.wefik-hrlist-picture { position: fixed; pointer-events: none; z-index: 50; border-radius: 8px; overflow: hidden; transform: translate(-50%, -50%) scale(var(--hrlist-scale, 0)) rotate(var(--hrlist-rot, 0deg)); transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease; opacity: var(--hrlist-opacity, 0); will-change: transform; }
.wefik-hrlist-picture img { display: block; width: 100%; height: 100%; object-fit: cover; }
.wefik-hrlist-inline { display: none; margin-top: 10px; border-radius: 8px; overflow: hidden; }
.wefik-hrlist-inline img { display: block; width: 100%; object-fit: cover; }
@media (hover: none) { .wefik-hrlist-item[data-expanded="true"] .wefik-hrlist-inline { display: block; } }
@media (prefers-reduced-motion: reduce) { .wefik-hrlist-picture { transition: none; } }
`

export type HoverRevealItem = {
  name: string
  /** Small text to the right of the name. */
  meta?: string
  /** URL of the image to reveal. */
  image: string
  /** Alt text for the image. */
  imageAlt?: string
}

export type HoverRevealListProps = Omit<React.HTMLAttributes<HTMLUListElement>, 'children'> & {
  items: HoverRevealItem[]
  /** Width of the floating picture in px. */
  imageWidth?: number
  /** Height of the floating picture in px. */
  imageHeight?: number
  /** Font size of the item name. */
  fontSize?: string
}

export function HoverRevealList({
  items,
  imageWidth = 220,
  imageHeight = 160,
  fontSize = '1.1rem',
  className,
  style,
  ...props
}: HoverRevealListProps) {
  const fine = useFinePointer()
  const picture = useRef<HTMLDivElement>(null)
  const [expanded, setExpanded] = useState<number | null>(null)
  const [imgSrc, setImgSrc] = useState('')

  const show = (index: number, x: number, y: number) => {
    setImgSrc(items[index].image)
    const el = picture.current
    if (!el) return
    el.style.left = `${x}px`
    el.style.top = `${y}px`
    el.style.setProperty('--hrlist-scale', '1')
    el.style.setProperty('--hrlist-opacity', '1')
    el.style.setProperty('--hrlist-rot', `${(index % 3) - 1}deg`)
  }

  const move = (x: number, y: number) => {
    const el = picture.current
    if (!el) return
    el.style.left = `${x}px`
    el.style.top = `${y}px`
  }

  const hide = () => {
    const el = picture.current
    if (!el) return
    el.style.setProperty('--hrlist-scale', '0')
    el.style.setProperty('--hrlist-opacity', '0')
  }

  return (
    <>
      <style href="wefik-hover-reveal-list" precedence="default">{css}</style>
      <ul
        {...props}
        data-slot="hover-reveal-list"
        className={cn('wefik-hrlist', className)}
        style={{ '--hrlist-size': fontSize, ...style } as React.CSSProperties}
      >
        {items.map((item, index) => (
          <li
            key={index}
            data-expanded={expanded === index}
            className="wefik-hrlist-item"
            onPointerEnter={(e) => {
              if (!fine) return
              show(index, e.clientX, e.clientY)
            }}
            onPointerMove={(e) => {
              if (!fine) return
              move(e.clientX, e.clientY)
            }}
            onPointerLeave={() => {
              if (!fine) return
              hide()
            }}
            onClick={() => {
              if (fine) return
              setExpanded((prev) => (prev === index ? null : index))
            }}
          >
            <div>
              <span className="wefik-hrlist-name">{item.name}</span>
              {/* Touch: show image inline below the name */}
              {!fine && (
                <div className="wefik-hrlist-inline">
                  <img src={item.image} alt={item.imageAlt ?? item.name} style={{ height: imageHeight }} />
                </div>
              )}
            </div>
            {item.meta && <span className="wefik-hrlist-meta">{item.meta}</span>}
          </li>
        ))}
      </ul>
      {/* Floating image for pointer devices */}
      {fine && (
        <div
          ref={picture}
          aria-hidden="true"
          className="wefik-hrlist-picture"
          style={{ width: imageWidth, height: imageHeight }}
        >
          {imgSrc && <img src={imgSrc} alt="" />}
        </div>
      )}
    </>
  )
}
