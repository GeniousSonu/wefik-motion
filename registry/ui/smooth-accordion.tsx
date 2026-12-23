'use client'

import { createContext, useContext, useId, useState } from 'react'
import { cn } from '@/lib/utils'

const CSS = `
.wefik-acc { width: 100%; }
.wefik-acc-item { border-bottom: 1px solid #e5e7eb; }
.dark .wefik-acc-item { border-bottom-color: #262626; }
.wefik-acc-trigger {
  display: flex; align-items: center; justify-content: space-between; gap: 0.75rem;
  width: 100%; padding: 1rem 0; text-align: left; border: none; background: transparent;
  cursor: pointer; font-size: 0.9375rem; font-weight: 500; color: #111;
  transition: color 0.15s;
}
.dark .wefik-acc-trigger { color: #f0f0f0; }
.wefik-acc-trigger:hover { color: #374151; }
.dark .wefik-acc-trigger:hover { color: #d1d5db; }
.wefik-acc-trigger:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; border-radius: 2px; }
.wefik-acc-chevron {
  flex: none; width: 1rem; height: 1rem; color: #9ca3af;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), color 0.15s;
}
.wefik-acc-trigger[aria-expanded="true"] .wefik-acc-chevron { transform: rotate(180deg); color: #374151; }
.dark .wefik-acc-trigger[aria-expanded="true"] .wefik-acc-chevron { color: #d1d5db; }
.wefik-acc-panel {
  overflow: hidden;
  display: grid; grid-template-rows: 0fr;
  transition: grid-template-rows 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}
.wefik-acc-panel[data-open="true"] { grid-template-rows: 1fr; }
.wefik-acc-inner { overflow: hidden; min-height: 0; }
.wefik-acc-content { padding-bottom: 1rem; font-size: 0.9rem; color: #374151; line-height: 1.65; }
.dark .wefik-acc-content { color: #a3a3a3; }
@media (prefers-reduced-motion: reduce) {
  .wefik-acc-panel { transition: none; }
  .wefik-acc-chevron { transition: none; }
}
`

type AccordionMode = 'single' | 'multiple'

interface AccordionCtx {
  openItems: Set<string>
  toggle: (id: string) => void
  level: number
}

const AccordionContext = createContext<AccordionCtx | null>(null)

export type SmoothAccordionProps = {
  /** Allow one or many items open at once. */
  mode?: AccordionMode
  /** Open item IDs in controlled mode. */
  value?: string[]
  /** Initially open items. */
  defaultValue?: string[]
  onChange?: (value: string[]) => void
  children: React.ReactNode
  className?: string
  /** Heading level for the triggers (h2–h6). */
  headingLevel?: 2 | 3 | 4 | 5 | 6
}

export function SmoothAccordion({ mode = 'single', value, defaultValue = [], onChange, children, className, headingLevel = 3 }: SmoothAccordionProps) {
  const [internal, setInternal] = useState<Set<string>>(new Set(defaultValue))
  const openItems = value ? new Set(value) : internal

  const toggle = (id: string) => {
    const next = new Set(openItems)
    if (next.has(id)) {
      next.delete(id)
    } else {
      if (mode === 'single') next.clear()
      next.add(id)
    }
    if (value === undefined) setInternal(next)
    onChange?.([...next])
  }

  return (
    <AccordionContext.Provider value={{ openItems, toggle, level: headingLevel }}>
      <style href="wefik-smooth-accordion" precedence="default">{CSS}</style>
      <div data-slot="smooth-accordion" className={cn('wefik-acc', className)}>
        {children}
      </div>
    </AccordionContext.Provider>
  )
}

export type SmoothAccordionItemProps = {
  /** Unique key within the accordion. */
  value: string
  /** The heading text. */
  title: React.ReactNode
  children: React.ReactNode
  className?: string
}

export function SmoothAccordionItem({ value, title, children, className }: SmoothAccordionItemProps) {
  const ctx = useContext(AccordionContext)
  if (!ctx) throw new Error('<SmoothAccordionItem> must be inside <SmoothAccordion>')
  const { openItems, toggle, level } = ctx
  const isOpen = openItems.has(value)
  const panelId = useId()
  const triggerId = useId()
  const Heading = `h${level}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6'

  return (
    <div className={cn('wefik-acc-item', className)}>
      <Heading style={{ margin: 0 }}>
        <button
          id={triggerId}
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          className="wefik-acc-trigger"
          onClick={() => toggle(value)}
        >
          {title}
          <svg className="wefik-acc-chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M4 6l4 4 4-4" />
          </svg>
        </button>
      </Heading>
      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
        className="wefik-acc-panel"
        data-open={isOpen.toString()}
      >
        <div className="wefik-acc-inner">
          <div className="wefik-acc-content">{children}</div>
        </div>
      </div>
    </div>
  )
}
