'use client'

import { useEffect } from 'react'
import { cn } from '@/lib/utils'

const styleId = 'wefik-hamburger-icon-style'
const CSS = `
.wefik-ham {
  display: inline-flex; align-items: center; justify-content: center;
  border: none; background: transparent; cursor: pointer; padding: 0.5rem;
  border-radius: 0.5rem; color: currentColor;
  transition: background-color 0.15s;
}
.wefik-ham:hover { background: rgb(0 0 0 / 0.06); }
.dark .wefik-ham:hover { background: rgb(255 255 255 / 0.08); }
.wefik-ham:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-ham-svg { display: block; overflow: visible; }
/* Common transition for all bar paths */
.wefik-ham-bar {
  transform-origin: 50% 50%;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s;
}
/* Style: spin - top bar rotates to /, bottom to \, middle fades */
.wefik-ham[data-style="spin"][aria-expanded="true"] .wefik-ham-top { transform: translateY(6px) rotate(45deg); }
.wefik-ham[data-style="spin"][aria-expanded="true"] .wefik-ham-mid { opacity: 0; transform: scaleX(0); }
.wefik-ham[data-style="spin"][aria-expanded="true"] .wefik-ham-bot { transform: translateY(-6px) rotate(-45deg); }
/* Style: squeeze - top rotates 45deg in place, bottom -45deg, middle fades */
.wefik-ham[data-style="squeeze"][aria-expanded="true"] .wefik-ham-top { transform: rotate(45deg) translate(4.5px, 4px); }
.wefik-ham[data-style="squeeze"][aria-expanded="true"] .wefik-ham-mid { opacity: 0; transform: scaleX(0); }
.wefik-ham[data-style="squeeze"][aria-expanded="true"] .wefik-ham-bot { transform: rotate(-45deg) translate(4.5px, -4px); }
/* Style: arrow - middle stays, top and bottom become an arrow > */
.wefik-ham[data-style="arrow"][aria-expanded="true"] .wefik-ham-top { transform: rotate(35deg) translate(1px, 3px) scaleX(0.6); }
.wefik-ham[data-style="arrow"][aria-expanded="true"] .wefik-ham-bot { transform: rotate(-35deg) translate(1px, -3px) scaleX(0.6); }
/* Style: elastic - top and bottom stretch then cross */
.wefik-ham[data-style="elastic"][aria-expanded="true"] .wefik-ham-top { transform: translateY(6px) rotate(45deg); }
.wefik-ham[data-style="elastic"][aria-expanded="true"] .wefik-ham-mid { transform: scaleX(0.7) translateX(-4px); opacity: 0; }
.wefik-ham[data-style="elastic"][aria-expanded="true"] .wefik-ham-bot { transform: translateY(-6px) rotate(-45deg); }
@media (prefers-reduced-motion: reduce) {
  .wefik-ham-bar { transition: none; }
}
`

export type HamburgerStyle = 'spin' | 'squeeze' | 'arrow' | 'elastic'

export type HamburgerIconProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Whether the menu is open. */
  open: boolean
  onToggle?: () => void
  /** Visual morph animation style. */
  morph?: HamburgerStyle
  /** SVG pixel size. */
  size?: number
  /** aria-label when closed. */
  openLabel?: string
  /** aria-label when open. */
  closeLabel?: string
}

export function HamburgerIcon({
  open,
  onToggle,
  morph = 'spin',
  size = 24,
  openLabel = 'Open menu',
  closeLabel = 'Close menu',
  className,
  ...props
}: HamburgerIconProps) {
  const sw = size / 12 // stroke width scales with icon size

  useEffect(() => {
    if (document.getElementById(styleId)) return
    const el = document.createElement('style')
    el.id = styleId; el.textContent = CSS
    document.head.appendChild(el)
  }, [])

  return (
    <>
      <button
        {...props}
        type="button"
        aria-expanded={open}
        aria-label={open ? closeLabel : openLabel}
        data-slot="hamburger-icon"
        data-style={morph}
        onClick={(e) => { props.onClick?.(e); onToggle?.() }}
        className={cn('wefik-ham', className)}
      >
        <svg
          className="wefik-ham-svg"
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth={sw}
          strokeLinecap="round"
          aria-hidden="true"
        >
          <line className="wefik-ham-bar wefik-ham-top" x1="4" y1="6" x2="20" y2="6" />
          <line className="wefik-ham-bar wefik-ham-mid" x1="4" y1="12" x2="20" y2="12" />
          <line className="wefik-ham-bar wefik-ham-bot" x1="4" y1="18" x2="20" y2="18" />
        </svg>
      </button>
    </>
  )
}
