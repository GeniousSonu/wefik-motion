'use client'

import { useRef, useState, useEffect } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-crumbs-wrap { position: relative; overflow: hidden; min-width: 0; }
.wefik-crumbs { display: flex; align-items: center; gap: 0; flex-wrap: nowrap; overflow: hidden; min-width: 0; }
.wefik-crumbs-measure {
  display: flex; align-items: center; gap: 0; flex-wrap: nowrap;
  position: absolute; visibility: hidden; pointer-events: none; top: 0; left: 0; white-space: nowrap;
}
.wefik-crumb { display: flex; align-items: center; gap: 0; min-width: 0; flex-shrink: 0; }
.wefik-crumb-link {
  font-size: 0.875rem; font-weight: 500; color: inherit; opacity: 0.75;
  text-decoration: none; padding: 4px 6px; border-radius: 6px; white-space: nowrap;
  transition: opacity 0.15s;
}
.wefik-crumb-link:hover { opacity: 1; }
.wefik-crumb-link:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-crumb[aria-current="page"] .wefik-crumb-link { opacity: 1; font-weight: 600; cursor: default; pointer-events: none; }
.wefik-crumb-sep { opacity: 0.3; font-size: 0.875rem; padding: 0 2px; flex-shrink: 0; user-select: none; }
.wefik-crumb-collapsed { position: relative; display: flex; align-items: center; }
.wefik-crumb-ellipsis {
  font-size: 0.875rem; font-weight: 500; color: inherit; opacity: 0.75;
  padding: 4px 8px; border-radius: 6px; border: 1.5px solid color-mix(in srgb, currentColor 16%, transparent);
  background: none; cursor: pointer; font: inherit; transition: opacity 0.15s;
}
.wefik-crumb-ellipsis:hover, .wefik-crumb-ellipsis:focus-visible { opacity: 1; }
.wefik-crumb-ellipsis:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-crumb-dropdown {
  position: absolute; top: calc(100% + 6px); left: 0; z-index: 50; min-width: 160px;
  background: var(--dd-bg, #fff); border-radius: 12px; padding: 6px;
  box-shadow: 0 8px 32px color-mix(in srgb, #000 14%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
}
.dark .wefik-crumb-dropdown { --dd-bg: #1a1a1a; }
.wefik-crumb-dd-item {
  display: block; padding: 8px 12px; border-radius: 8px; font-size: 0.875rem; font-weight: 500;
  color: inherit; text-decoration: none; white-space: nowrap;
  transition: background 0.12s;
}
.wefik-crumb-dd-item:hover { background: color-mix(in srgb, currentColor 8%, transparent); }
.wefik-crumb-dd-item:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
`

export type Crumb = {
  label: string
  href?: string
}

export type CrumbTrailProps = Omit<React.HTMLAttributes<HTMLElement>, 'children'> & {
  items: Crumb[]
  /** Items to always keep visible at each end when collapsed. */
  keepEnds?: number
}

function CrumbLink({ item, isCurrent }: { item: Crumb; isCurrent: boolean }) {
  if (isCurrent || !item.href) {
    return <span className="wefik-crumb-link">{item.label}</span>
  }
  return <a href={item.href} className="wefik-crumb-link">{item.label}</a>
}

function Sep() {
  return <span className="wefik-crumb-sep" aria-hidden="true">/</span>
}

/** Breadcrumbs that collapse middle items when the container is too narrow. */
export function CrumbTrail({ items, keepEnds = 1, className, style, ...props }: CrumbTrailProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const measureRef = useRef<HTMLOListElement>(null)
  const [collapsed, setCollapsed] = useState(false)
  const [dropOpen, setDropOpen] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const measure = measureRef.current
    if (!wrap || !measure) return

    const check = () => {
      setCollapsed(measure.scrollWidth > wrap.clientWidth)
    }

    check()
    const ro = new ResizeObserver(check)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [items])

  // Close dropdown when clicking outside
  useEffect(() => {
    if (!dropOpen) return
    const close = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setDropOpen(false)
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [dropOpen])

  const starts = items.slice(0, keepEnds)
  const middle = items.slice(keepEnds, items.length - keepEnds)
  const ends = items.slice(items.length - keepEnds)
  const showCollapse = collapsed && middle.length > 0

  return (
    <>
      <style href="wefik-crumb-trail" precedence="default">{css}</style>
      <nav
        {...(props as React.HTMLAttributes<HTMLElement>)}
        aria-label="Breadcrumb"
        data-slot="crumb-trail"
        className={cn(className)}
        style={style}
      >
        <div ref={wrapRef} className="wefik-crumbs-wrap">
          {/* Never seen or read out: tells how wide the whole path would be. */}
          <ol ref={measureRef} className="wefik-crumbs-measure" aria-hidden="true">
            {items.map((item, i) => (
              <li key={i} className="wefik-crumb">
                {i > 0 && <Sep />}
                <span className="wefik-crumb-link">{item.label}</span>
              </li>
            ))}
          </ol>

          {/* Visible row */}
          <ol className="wefik-crumbs">
            {!showCollapse
              ? items.map((item, i) => (
                  <li key={i} className="wefik-crumb" aria-current={i === items.length - 1 ? 'page' : undefined}>
                    {i > 0 && <Sep />}
                    <CrumbLink item={item} isCurrent={i === items.length - 1} />
                  </li>
                ))
              : (
                <>
                  {starts.map((item, i) => (
                    <li key={i} className="wefik-crumb">
                      <CrumbLink item={item} isCurrent={false} />
                      <Sep />
                    </li>
                  ))}
                  <li className="wefik-crumb wefik-crumb-collapsed">
                    <div style={{ position: 'relative' }}>
                      <button
                        type="button"
                        className="wefik-crumb-ellipsis"
                        aria-expanded={dropOpen}
                        aria-label={`Show ${middle.length} more breadcrumbs`}
                        onClick={() => setDropOpen((v) => !v)}
                      >
                        •••
                      </button>
                      {dropOpen && (
                        <div className="wefik-crumb-dropdown" role="menu">
                          {middle.map((item, i) => (
                            item.href
                              ? <a key={i} href={item.href} className="wefik-crumb-dd-item" role="menuitem">{item.label}</a>
                              : <span key={i} className="wefik-crumb-dd-item">{item.label}</span>
                          ))}
                        </div>
                      )}
                    </div>
                    <Sep />
                  </li>
                  {ends.map((item, i) => (
                    <li key={i} className="wefik-crumb" aria-current={i === ends.length - 1 ? 'page' : undefined}>
                      {i > 0 && <Sep />}
                      <CrumbLink item={item} isCurrent={i === ends.length - 1} />
                    </li>
                  ))}
                </>
              )}
          </ol>
        </div>
      </nav>
    </>
  )
}
