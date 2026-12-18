'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-halftone-style'
const css = `
@property --ht-x { syntax: "<length-percentage>"; inherits: true; initial-value: 50%; }
@property --ht-y { syntax: "<length-percentage>"; inherits: true; initial-value: 40%; }
@property --ht-r { syntax: "<length-percentage>"; inherits: true; initial-value: 0px; }
.wefik-ht { --surface: #f5f4f0; --ink: #141414; --muted: #69665e; --line: rgba(20, 20, 20, 0.16); --dot: var(--ink); --reach: 150%; --follow: 34%;
  width: var(--w); max-width: 100%; border-radius: var(--r); background: var(--surface); color: var(--ink); padding: 10px; box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.05), 0 24px 40px -22px rgba(0, 0, 0, 0.35); transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-ht[data-on="true"], .wefik-ht:hover, .wefik-ht:focus-within { transform: translateY(-3px); }
.wefik-ht-media { position: relative; overflow: hidden; border-radius: calc(var(--r) - 10px); aspect-ratio: var(--aspect); background: color-mix(in srgb, var(--ink) 4%, var(--surface)); isolation: isolate; }
.wefik-ht-dots { position: absolute; inset: 0; background: var(--dot); -webkit-mask-size: 100% 100%; mask-size: 100% 100%; -webkit-mask-repeat: no-repeat; mask-repeat: no-repeat; opacity: 0; transition: opacity 0.6s ease; }
.wefik-ht-dots[data-ready="true"] { opacity: 1; }
.wefik-ht-dots[data-fallback="true"] { background: none; }
.wefik-ht-dots[data-fallback="true"] img { width: 100%; height: 100%; object-fit: cover; filter: grayscale(1) contrast(1.6); -webkit-mask-image: radial-gradient(circle, #000 34%, transparent 36%); -webkit-mask-size: var(--cell) var(--cell); mask-image: radial-gradient(circle, #000 34%, transparent 36%); mask-size: var(--cell) var(--cell); }
.wefik-ht-photo { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; clip-path: circle(var(--ht-r) at var(--ht-x) var(--ht-y)); transition: --ht-r 0.8s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease; }
.wefik-ht[data-reveal="fade"] .wefik-ht-photo { clip-path: none; opacity: 0; }
.wefik-ht[data-reveal="follow"] .wefik-ht-photo { transition: --ht-r 0.45s cubic-bezier(0.22, 1, 0.36, 1), --ht-x 0.25s ease-out, --ht-y 0.25s ease-out; }
.wefik-ht[data-on="true"] .wefik-ht-photo, .wefik-ht:hover .wefik-ht-photo, .wefik-ht:focus-within .wefik-ht-photo { --ht-r: var(--reach); }
.wefik-ht[data-reveal="follow"][data-on="true"] .wefik-ht-photo, .wefik-ht[data-reveal="follow"]:hover .wefik-ht-photo, .wefik-ht[data-reveal="follow"]:focus-within .wefik-ht-photo { --ht-r: var(--follow); }
.wefik-ht[data-reveal="fade"][data-on="true"] .wefik-ht-photo, .wefik-ht[data-reveal="fade"]:hover .wefik-ht-photo, .wefik-ht[data-reveal="fade"]:focus-within .wefik-ht-photo { opacity: 1; }
.wefik-ht-index { position: absolute; top: 12px; left: 12px; z-index: 1; border-radius: 999px; padding: 3px 9px; background: var(--surface); font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; letter-spacing: 0.04em; color: var(--ink); transition: opacity 0.4s ease; }
.wefik-ht[data-on="true"] .wefik-ht-index, .wefik-ht:hover .wefik-ht-index, .wefik-ht:focus-within .wefik-ht-index { opacity: 0; }
.wefik-ht-foot { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 16px 8px 8px 10px; }
.wefik-ht-title { font-size: 1.15rem; font-weight: 500; letter-spacing: -0.02em; line-height: 1.25; }
.wefik-ht-sub { margin-top: 3px; font-size: 0.875rem; color: var(--muted); }
.wefik-ht-go { flex: none; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--line); background: transparent; color: var(--ink); cursor: pointer; transition: background 0.35s ease, color 0.35s ease, border-color 0.35s ease, transform 0.2s ease; }
.wefik-ht[data-on="true"] .wefik-ht-go, .wefik-ht:hover .wefik-ht-go, .wefik-ht:focus-within .wefik-ht-go { background: var(--ink); color: var(--surface); border-color: var(--ink); }
.wefik-ht-go svg { transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-ht-go:hover svg { transform: translateX(2px); }
.wefik-ht-go:active { transform: scale(0.94); }
.wefik-ht-go:focus-visible { outline: 2px solid var(--ink); outline-offset: 3px; }
@media (prefers-reduced-motion: reduce) { .wefik-ht, .wefik-ht *, .wefik-ht-photo { transition: none !important; } }
`

export type HalftoneCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'title'> & {
  /** Address of the picture. A picture from another site needs to allow cross-origin use, or the dots are replaced by a simpler look. */
  image: string
  /** Describes the picture for people who cannot see it. */
  alt?: string
  /** Heading under the picture. */
  title?: string
  /** Line under the heading. */
  subtitle?: string
  /** A small number or label in the corner of the picture. */
  index?: string
  /** Where the round button goes. A plain button when left out. */
  href?: string
  /** Size of each dot cell in pixels. Smaller is finer. */
  dotSize?: number
  /** Brightness of the dots from 0.5 to 2.5. */
  contrast?: number
  /** Dots mark the light parts of the picture instead of the dark ones. */
  invert?: boolean
  /** How the real picture appears: spreading from the pointer, following it, or fading in. */
  reveal?: 'spread' | 'follow' | 'fade'
  /** Width of the card in pixels. */
  width?: number
  /** Corner radius of the card in pixels. */
  radius?: number
  /** Width divided by height of the picture. */
  aspect?: number
  /** Colour of the card, as a hex value. */
  surface?: string
  /** Colour of the dots, text and button. */
  textColor?: string
  /** Show the round button. */
  showArrow?: boolean
  /** Show the real picture without waiting for the pointer. */
  revealed?: boolean
  /** Called when the round button is pressed and no href is set. */
  onAction?: () => void
}

/** Builds a PNG whose opaque dots are bigger where the picture is darker, to be used as a mask. */
function halftone(image: HTMLImageElement, width: number, height: number, cell: number, contrast: number, invert: boolean): string {
  const cols = Math.max(1, Math.ceil(width / cell))
  const rows = Math.max(1, Math.ceil(height / cell))
  const sample = document.createElement('canvas')
  sample.width = cols
  sample.height = rows
  const sampler = sample.getContext('2d', { willReadFrequently: true })
  if (!sampler) throw new Error('no canvas')
  // Covers the grid the same way object-fit: cover covers the box.
  const scale = Math.max(cols / image.naturalWidth, rows / image.naturalHeight)
  sampler.drawImage(image, (cols - image.naturalWidth * scale) / 2, (rows - image.naturalHeight * scale) / 2, image.naturalWidth * scale, image.naturalHeight * scale)
  const { data } = sampler.getImageData(0, 0, cols, rows)

  const ratio = Math.min(2, window.devicePixelRatio || 1)
  const out = document.createElement('canvas')
  out.width = Math.round(width * ratio)
  out.height = Math.round(height * ratio)
  const paint = out.getContext('2d')
  if (!paint) throw new Error('no canvas')
  paint.scale(ratio, ratio)
  const stepX = width / cols
  const stepY = height / rows
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const at = (row * cols + col) * 4
      const light = (0.2126 * data[at] + 0.7152 * data[at + 1] + 0.0722 * data[at + 2]) / 255
      let dark = Math.min(1, Math.max(0, (1 - light - 0.5) * contrast + 0.5))
      if (invert) dark = 1 - dark
      // The dot's area follows the darkness, so the radius follows its square root.
      const radius = Math.sqrt(dark) * Math.max(stepX, stepY) * 0.54
      if (radius < 0.35) continue
      paint.beginPath()
      paint.arc((col + 0.5) * stepX, (row + 0.5) * stepY, radius, 0, Math.PI * 2)
      paint.fill()
    }
  }
  return out.toDataURL('image/png')
}

export function HalftoneCard({
  image,
  alt = '',
  title = 'Name',
  subtitle = 'Role',
  index,
  href,
  dotSize = 7,
  contrast = 1.2,
  invert = false,
  reveal = 'spread',
  width = 280,
  radius = 28,
  aspect = 0.8,
  surface,
  textColor,
  showArrow = true,
  revealed = false,
  onAction,
  className,
  style,
  onPointerEnter,
  onPointerMove,
  onPointerDown,
  ...props
}: HalftoneCardProps) {
  const media = useRef<HTMLDivElement>(null)
  const [mask, setMask] = useState<string | null>(null)
  const [fallback, setFallback] = useState(false)
  const [pinned, setPinned] = useState(false)

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  // The dots are drawn again when the picture, the size or the look changes.
  useEffect(() => {
    const box = media.current
    if (!box) return
    let cancelled = false
    let frame = 0
    const source = new Image()
    source.crossOrigin = 'anonymous'
    source.decoding = 'async'
    const draw = () => {
      if (cancelled || !source.naturalWidth || !box.clientWidth) return
      try {
        setMask(halftone(source, box.clientWidth, box.clientHeight, dotSize, contrast, invert))
        setFallback(false)
      } catch {
        // A picture that forbids reading its pixels still gets a simpler dotted look.
        setFallback(true)
      }
    }
    source.onload = draw
    source.onerror = () => setFallback(true)
    source.src = image
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(draw)
    })
    observer.observe(box)
    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
      observer.disconnect()
    }
  }, [image, dotSize, contrast, invert, aspect, width])

  const place = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = media.current?.getBoundingClientRect()
    if (!box) return
    event.currentTarget.style.setProperty('--ht-x', `${event.clientX - box.left}px`)
    event.currentTarget.style.setProperty('--ht-y', `${event.clientY - box.top}px`)
  }

  const vars: Record<string, string | number> = { '--w': `${width}px`, '--r': `${radius}px`, '--aspect': aspect, '--cell': `${dotSize}px` }
  if (surface) vars['--surface'] = surface
  if (textColor) {
    vars['--ink'] = textColor
    vars['--line'] = `color-mix(in srgb, ${textColor} 22%, transparent)`
    vars['--muted'] = `color-mix(in srgb, ${textColor} 55%, transparent)`
  }
  const Action = href ? 'a' : 'button'

  return (
    <div
      {...props}
      data-slot="halftone-card"
      data-on={revealed || pinned}
      data-reveal={reveal}
      style={{ ...vars, ...style } as React.CSSProperties}
      // The reveal starts where the pointer comes in, then follows it.
      onPointerEnter={(event) => {
        place(event)
        onPointerEnter?.(event)
      }}
      onPointerMove={(event) => {
        place(event)
        onPointerMove?.(event)
      }}
      onPointerDown={(event) => {
        // A finger has no hover, so a tap shows or hides the picture.
        if (event.pointerType === 'touch') {
          place(event)
          setPinned((current) => !current)
        }
        onPointerDown?.(event)
      }}
      className={cn('wefik-ht', className)}
    >
      <div ref={media} className="wefik-ht-media">
        <span
          aria-hidden="true"
          data-ready={Boolean(mask) || fallback}
          data-fallback={fallback}
          className="wefik-ht-dots"
          style={mask ? { WebkitMaskImage: `url(${mask})`, maskImage: `url(${mask})` } : undefined}
        >
          {fallback && <img src={image} alt="" />}
        </span>
        <img src={image} alt={alt} className="wefik-ht-photo" />
        {index && <span className="wefik-ht-index">{index}</span>}
      </div>
      <div className="wefik-ht-foot">
        <div className="min-w-0">
          <h3 className="wefik-ht-title">{title}</h3>
          <p className="wefik-ht-sub">{subtitle}</p>
        </div>
        {showArrow && (
          <Action
            {...(href ? { href } : { type: 'button' as const, onClick: onAction })}
            aria-label={`Open ${title}`}
            className="wefik-ht-go"
          >
            <svg aria-hidden="true" viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Action>
        )}
      </div>
    </div>
  )
}
