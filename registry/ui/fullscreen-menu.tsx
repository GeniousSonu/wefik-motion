'use client'

import { useEffect, useRef, useState, useId } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'

const css = `
.wefik-fsm-trigger {
  display: inline-flex; align-items: center; justify-content: center;
  width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent);
  background: none; cursor: pointer; font: inherit; color: inherit; transition: background 0.15s;
}
.wefik-fsm-trigger:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-fsm-trigger:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-fsm-overlay {
  position: fixed; inset: 0; z-index: 200;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: var(--fsm-overlay, #000);
  opacity: 0; pointer-events: none;
  transition: opacity 0.4s cubic-bezier(0.22, 1, 0.36, 1);
}
.wefik-fsm-overlay[data-open="true"] { opacity: 1; pointer-events: auto; }
.wefik-fsm-close {
  position: absolute; top: 20px; right: 20px;
  width: 44px; height: 44px; border-radius: 12px; border: 1.5px solid rgba(255,255,255,.2);
  background: none; cursor: pointer; color: #fff; font: inherit; display: flex; align-items: center; justify-content: center;
  transition: background 0.15s;
}
.wefik-fsm-close:hover { background: rgba(255,255,255,.1); }
.wefik-fsm-close:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-fsm-nav { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.wefik-fsm-link {
  font-size: clamp(2.5rem, 7vw, 5rem); font-weight: 800; line-height: 1.1;
  color: rgba(255,255,255,.9); text-decoration: none; letter-spacing: -0.025em;
  opacity: 0; transform: translateY(32px);
  transition: opacity 0.4s, transform 0.4s cubic-bezier(0.22, 1, 0.36, 1), color 0.15s;
  cursor: pointer; background: none; border: none; font: inherit;
}
.wefik-fsm-link:hover { color: #fff; opacity: 1 !important; }
.wefik-fsm-link:focus-visible { outline: 2px solid #3b82f6; outline-offset: 4px; }
.wefik-fsm-overlay[data-open="true"] .wefik-fsm-link { opacity: 0.75; transform: none; }
@media (prefers-reduced-motion: reduce) {
  .wefik-fsm-overlay { transition: none; }
  .wefik-fsm-link { transition: none; opacity: 1 !important; transform: none !important; }
}
`

export type FullscreenLink = {
  id: string
  label: string
  href?: string
  onSelect?: () => void
}

export type FullscreenMenuProps = {
  links: FullscreenLink[]
  triggerLabel?: string
  'aria-label'?: string
}

/** An overlay menu with staggered huge links and focus trap. */
export function FullscreenMenu({ links, triggerLabel = 'Open menu', 'aria-label': ariaLabel = 'Full-screen navigation' }: FullscreenMenuProps) {
  const motionSafe = useMotionSafe()
  const [open, setOpen] = useState(false)
  const overlayRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const uid = useId()

  const openMenu = () => setOpen(true)
  const closeMenu = () => { setOpen(false); triggerRef.current?.focus() }

  // Focus trap
  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => closeRef.current?.focus())
    const trap = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu()
      if (e.key !== 'Tab') return
      const overlay = overlayRef.current
      if (!overlay) return
      const focusable = Array.from(overlay.querySelectorAll<HTMLElement>('button, a, [tabindex="0"]')).filter((el) => !el.closest('[hidden]'))
      if (!focusable.length) return
      const first = focusable[0]; const last = focusable[focusable.length - 1]
      if (e.shiftKey ? document.activeElement === first : document.activeElement === last) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    document.addEventListener('keydown', trap)
    return () => document.removeEventListener('keydown', trap)
  }, [open])

  return (
    <>
      <style href="wefik-fullscreen-menu" precedence="default">{css}</style>
      <button
        ref={triggerRef}
        type="button"
        className="wefik-fsm-trigger"
        onClick={openMenu}
        aria-expanded={open}
        aria-controls={`${uid}-overlay`}
        aria-label={triggerLabel}
      >
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
          <path d="M3 5h12M3 9h12M3 13h12" />
        </svg>
      </button>
      <div
        id={`${uid}-overlay`}
        ref={overlayRef}
        className="wefik-fsm-overlay"
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel}
        inert={!open || undefined}
      >
        <button ref={closeRef} type="button" className="wefik-fsm-close" onClick={closeMenu} aria-label="Close menu">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M4 4l10 10M14 4L4 14" />
          </svg>
        </button>
        <nav className="wefik-fsm-nav" aria-label={ariaLabel}>
          {links.map((link, i) => (
            link.href ? (
              <a
                key={link.id}
                href={link.href}
                className="wefik-fsm-link"
                style={motionSafe ? { transitionDelay: open ? `${i * 0.06}s` : '0s' } : undefined}
                onClick={closeMenu}
              >
                {link.label}
              </a>
            ) : (
              <button
                key={link.id}
                type="button"
                className="wefik-fsm-link"
                style={motionSafe ? { transitionDelay: open ? `${i * 0.06}s` : '0s' } : undefined}
                onClick={() => { link.onSelect?.(); closeMenu() }}
              >
                {link.label}
              </button>
            )
          ))}
        </nav>
      </div>
    </>
  )
}
