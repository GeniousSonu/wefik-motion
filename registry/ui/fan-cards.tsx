'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-fan-cards-style'
const css = `
.wefik-fan { --card: #ffffff; --ink: #121212; --active: #2b2b2b; --active-ink: #ffffff; position: relative; width: 100%; max-width: var(--W); height: var(--H); margin-inline: auto; touch-action: manipulation; }
.wefik-fan-slot { position: absolute; left: 50%; top: 12px; width: var(--cw); height: var(--ch); margin-left: calc(var(--cw) / -2); transform: translate(var(--x), var(--y)) rotate(var(--rot)); transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-fan-card { --fg: var(--ink); position: relative; display: flex; flex-direction: column; width: 100%; height: 100%; padding: 12px; border-radius: var(--r); background: var(--card); color: var(--fg); text-decoration: none; text-align: left; overflow: hidden; box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05), 0 20px 36px -20px rgba(0, 0, 0, 0.4); transition: transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), background 0.35s ease, color 0.35s ease, box-shadow 0.35s ease; outline: none; }
.wefik-fan-card[data-active="true"] { --fg: var(--active-ink); background: var(--active); box-shadow: 0 1px 0 rgba(0, 0, 0, 0.1), 0 34px 50px -22px rgba(0, 0, 0, 0.6); }
.wefik-fan[data-open="true"] .wefik-fan-card[data-active="true"] { transform: rotate(calc(var(--rot) * -1)) translateY(calc(var(--lift) * -1)) scale(1.06); }
.wefik-fan-card:focus-visible { box-shadow: 0 0 0 2px var(--card), 0 0 0 4px var(--fg); }
.wefik-fan-media { position: relative; flex: none; display: grid; place-items: center; height: 44%; border-radius: calc(var(--r) - 8px); background: color-mix(in srgb, var(--fg) 8%, transparent); overflow: hidden; }
.wefik-fan-media > svg, .wefik-fan-media > img { height: 92%; width: auto; max-width: 92%; object-fit: contain; }
.wefik-fan-body { display: flex; flex: 1; flex-direction: column; justify-content: flex-end; padding: 0 4px 6px; min-height: 0; }
.wefik-fan-role { font-size: 0.78rem; color: color-mix(in srgb, var(--fg) 58%, transparent); }
.wefik-fan-name { margin-top: 2px; font-size: calc(var(--cw) * 0.105); font-weight: 700; letter-spacing: -0.035em; line-height: 1.05; }
.wefik-fan-bio { margin-top: 8px; font-size: 0.8rem; line-height: 1.36; color: color-mix(in srgb, var(--fg) 68%, transparent); }
.wefik-fan-card[data-active="true"] .wefik-fan-bio { color: color-mix(in srgb, var(--fg) 90%, transparent); }
.wefik-fan-go, .wefik-fan-pill { position: absolute; top: 9px; right: 9px; display: inline-flex; align-items: center; justify-content: center; gap: 6px; transition: opacity 0.3s ease, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1); }
.wefik-fan-go { width: 30px; height: 30px; border-radius: 50%; background: var(--fg); color: var(--card); }
.wefik-fan-pill { height: 30px; padding: 0 12px; border-radius: 999px; background: var(--active-ink); color: var(--active); font-size: 0.78rem; font-weight: 500; opacity: 0; transform: translateX(8px) scale(0.92); }
.wefik-fan[data-open="true"] .wefik-fan-card[data-active="true"] .wefik-fan-go { opacity: 0; transform: scale(0.6); }
.wefik-fan[data-open="true"] .wefik-fan-card[data-active="true"] .wefik-fan-pill { opacity: 1; transform: none; }
.wefik-fan[data-layout="fan"][data-open="false"] .wefik-fan-card:not([data-active="true"]) { box-shadow: 0 1px 0 rgba(0, 0, 0, 0.05), 0 10px 20px -14px rgba(0, 0, 0, 0.35); }
.wefik-fan[data-mode="stack"] .wefik-fan-slot { cursor: pointer; }
@media (prefers-reduced-motion: reduce) { .wefik-fan-slot, .wefik-fan-card, .wefik-fan-go, .wefik-fan-pill { transition: none; } }
`

export type FanCardItem = {
  /** Name shown in large type. */
  name: string
  /** Small line above the name. */
  role: string
  /** A sentence or two under the name. */
  bio: string
  /** Picture or illustration for the top of the card: an image, an SVG or anything that fits a box. */
  avatar?: React.ReactNode
  /** Makes the whole card a link. */
  href?: string
}

export type FanCardsProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** The cards, in order. Three to seven look best in a fan. */
  items: FanCardItem[]
  /** A fan that spreads when the pointer is over it, or a tidy stack that you click through. */
  layout?: 'fan' | 'stack'
  /** On a narrow screen the fan squeezes to fit, and becomes a stack when there is no room left. */
  responsive?: boolean
  /** How far apart the cards sit while the fan is closed, in pixels. */
  pile?: number
  /** The card that starts raised, counting from 0. -1 raises none until the pointer is over one. */
  defaultActive?: number
  /** Width of one card in pixels. */
  cardWidth?: number
  /** Distance between neighbouring cards in a fan, in pixels. */
  spread?: number
  /** Turn of each card away from the middle, in degrees. */
  tilt?: number
  /** How far the outer cards of a fan sag, in pixels. */
  arc?: number
  /** How far the raised card rises, in pixels. */
  lift?: number
  /** Corner radius of the cards in pixels. */
  radius?: number
  /** Show the round arrow, and the label on the raised card. */
  showArrow?: boolean
  /** Text on the raised card's button. */
  connectLabel?: string
  /** Colour of the resting cards, as a hex value. */
  surface?: string
  /** Colour of the raised card, as a hex value. */
  activeSurface?: string
  /** Text colour on the resting cards. */
  textColor?: string
  /** Text colour on the raised card. */
  activeTextColor?: string
}

const arrow = (
  <svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4.5 11.5l7-7M5.5 4.5h6v6" />
  </svg>
)

export function FanCards({
  items,
  layout = 'fan',
  responsive = true,
  pile = 10,
  defaultActive = 2,
  cardWidth = 230,
  spread = 150,
  tilt = 6,
  arc = 12,
  lift = 14,
  radius = 24,
  showArrow = true,
  connectLabel = 'Connect',
  surface,
  activeSurface,
  textColor,
  activeTextColor,
  className,
  style,
  onPointerEnter,
  onPointerDown,
  onPointerLeave,
  onFocus,
  onBlur,
  ...props
}: FanCardsProps) {
  const count = items.length
  const root = useRef<HTMLDivElement>(null)
  const [hover, setHover] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  const [room, setRoom] = useState<number | null>(null)
  const [front, setFront] = useState(Math.max(0, Math.min(count - 1, defaultActive)))
  const resting = defaultActive < 0 ? -1 : Math.min(count - 1, defaultActive)
  const middle = (count - 1) / 2

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const element = document.createElement('style')
    element.id = styleId
    element.textContent = css
    document.head.appendChild(element)
  }, [])

  // The fan fits whatever room it is given: it squeezes first, and turns into a stack when the cards would overlap too much to read.
  useEffect(() => {
    const box = root.current
    if (!box) return
    const measure = () => setRoom(box.clientWidth)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box)
    return () => observer.disconnect()
  }, [])

  const minSpread = 44
  const padding = 40
  const natural = cardWidth + Math.max(0, count - 1) * spread + padding
  const fitted = room === null || room >= natural ? spread : Math.max(0, (room - cardWidth - padding) / Math.max(1, count - 1))
  const stacked = layout === 'stack' || (responsive && count > 1 && fitted < minSpread)
  const mode = stacked ? 'stack' : 'fan'
  const cw = room === null ? cardWidth : Math.max(150, Math.min(cardWidth, room - 48))
  const gap = stacked ? 0 : fitted
  const cardHeight = Math.round(cw * 1.32)
  const sag = arc * middle * middle
  const height = cardHeight + (stacked ? 32 : sag + lift) + 28
  const focus = resting < 0 ? Math.floor(middle) : resting
  const spreadOut = open && !stacked
  const active = stacked ? front : spreadOut ? (hover ?? resting) : resting

  const vars: Record<string, string | number> = { '--W': `${natural}px`, '--H': `${height}px`, '--cw': `${cw}px`, '--ch': `${cardHeight}px`, '--r': `${radius}px`, '--lift': `${lift}px` }
  if (surface) vars['--card'] = surface
  if (activeSurface) vars['--active'] = activeSurface
  if (textColor) vars['--ink'] = textColor
  if (activeTextColor) vars['--active-ink'] = activeTextColor

  // While the fan is open the raised card is on top and the outer cards sit lower.
  const isRaised = (index: number) => (index === active ? 60 : 40 - Math.round(Math.abs(index - middle) * 4))

  return (
    <div
      {...props}
      ref={root}
      data-slot="fan-cards"
      data-layout={layout}
      data-mode={mode}
      data-open={spreadOut}
      style={{ ...vars, ...style } as React.CSSProperties}
      onPointerEnter={(event) => {
        // A mouse opens the fan by being over it. A finger opens it with a tap, below.
        if (event.pointerType !== 'touch') setOpen(true)
        onPointerEnter?.(event)
      }}
      onPointerDown={(event) => {
        if (event.pointerType === 'touch') setOpen(true)
        onPointerDown?.(event)
      }}
      onPointerLeave={(event) => {
        if (event.pointerType !== 'touch') {
          setOpen(false)
          setHover(null)
        }
        onPointerLeave?.(event)
      }}
      onFocus={(event) => {
        setOpen(true)
        onFocus?.(event)
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setOpen(false)
          setHover(null)
        }
        onBlur?.(event)
      }}
      className={cn('wefik-fan', className)}
    >
      {items.map((item, index) => {
        // A fan sits cards round the middle one. A stack tucks the others behind the front card.
        const offset = index - middle
        const behind = (index - front + count) % count
        const away = index - focus
        let x = offset * gap
        let y = offset * offset * arc
        let rot = offset * tilt
        let raised = isRaised(index)
        if (stacked) {
          x = -9 * behind
          y = -5 * behind
          rot = -3.5 * behind
          raised = count - behind
        } else if (!spreadOut) {
          // Closed: the cards lie in a loose pile with the resting card on top.
          x = away * pile
          y = Math.abs(away) * 3
          rot = away * tilt * 0.35
          raised = 40 - Math.abs(away) * 3
        }
        const isActive = index === active
        const Tag = item.href ? 'a' : 'div'
        const select = () => {
          if (spreadOut) setHover(index)
        }
        return (
          <div
            key={item.name}
            className="wefik-fan-slot"
            style={{ '--x': `${x}px`, '--y': `${y}px`, '--rot': `${rot}deg`, zIndex: raised } as React.CSSProperties}
            onPointerEnter={stacked ? undefined : select}
            onPointerDown={(event) => {
              // A finger has no hover, so a tap raises the card once the fan is open.
              if (!stacked && event.pointerType === 'touch') select()
            }}
          >
            <Tag
              {...(item.href ? { href: item.href } : { tabIndex: stacked && behind > 0 ? -1 : 0 })}
              aria-hidden={stacked && behind > 0 ? true : undefined}
              data-active={isActive}
              className="wefik-fan-card"
              onFocus={stacked ? undefined : () => setHover(index)}
              onClick={stacked && !item.href ? () => setFront((current) => (current + 1) % count) : undefined}
              onKeyDown={
                stacked && !item.href
                  ? (event: React.KeyboardEvent) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setFront((current) => (current + 1) % count)
                      }
                    }
                  : undefined
              }
            >
              <div className="wefik-fan-media">
                {item.avatar}
                {showArrow && (
                  <>
                    <span aria-hidden="true" className="wefik-fan-go">
                      {arrow}
                    </span>
                    <span aria-hidden="true" className="wefik-fan-pill">
                      {connectLabel}
                      {arrow}
                    </span>
                  </>
                )}
              </div>
              <div className="wefik-fan-body">
                <p className="wefik-fan-role">{item.role}</p>
                <h3 className="wefik-fan-name">{item.name}</h3>
                <p className="wefik-fan-bio">{item.bio}</p>
              </div>
            </Tag>
          </div>
        )
      })}
    </div>
  )
}
