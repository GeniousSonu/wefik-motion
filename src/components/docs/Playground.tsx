'use client'

import { useRef, useState, useSyncExternalStore } from 'react'
import { demos } from '@/catalog/demos'
import type { Control, PropDoc, Snippet } from '@/catalog/types'
import { backgrounds, type Background, type PreviewTheme } from '@/lib/preview-config'
import { toJsx } from '@/lib/to-jsx'
import { controlRow } from './control-row'
import { ControlField } from './ControlField'
import { CopyButton } from './CopyButton'
import { DeviceFrame } from './DeviceFrame'
import { Icon } from './icons'
import { PreviewBoundary } from './PreviewBoundary'
import { Tooltip } from './Tooltip'
import { segmentedItem, segmentedList } from './segmented-styles'

const views = [
  ['Desktop', 'desktop'],
  ['Tablet', 'tablet'],
  ['Phone', 'phone'],
] as const
/** Tells React when the site's own theme changes, so the button always offers the other one. */
function watchSiteTheme(notify: () => void) {
  const observer = new MutationObserver(notify)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => observer.disconnect()
}

const tool = 'grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg aria-pressed:bg-raised aria-pressed:text-fg'

export function Playground({
  name,
  componentName,
  controls,
  props,
  snippet,
  scrolls,
  code,
  header,
  children,
}: {
  name: string
  componentName: string
  controls: Control[]
  props: PropDoc[]
  snippet?: Snippet
  /** The stage scrolls like a page. */
  scrolls?: boolean
  /** Shown in place of the preview under "Code". */
  code?: React.ReactNode
  /** The page's title, above the preview. */
  header?: React.ReactNode
  /** The rest of the page, below the preview. */
  children?: React.ReactNode
}) {
  const defaults = () => Object.fromEntries(controls.map((control) => [control.prop, control.default]))
  const [values, setValues] = useState<Record<string, unknown>>(defaults)
  const [background, setBackground] = useState<Background>('grid')
  // Null follows the site; the theme button sets the component's own theme without touching the site.
  const [theme, setTheme] = useState<PreviewTheme>(null)
  const siteTheme = useSyncExternalStore(watchSiteTheme, () => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'), () => 'light')
  const shown = theme ?? siteTheme
  const other = shown === 'dark' ? 'light' : 'dark'
  // A new key gives a crashed preview a fresh start as soon as any value changes.
  const [revision, setRevision] = useState(0)
  const [crashed, setCrashed] = useState(false)
  const [view, setView] = useState<'Preview' | 'Code'>('Preview')
  const [device, setDevice] = useState<(typeof views)[number][0]>('Desktop')
  const stage = useRef<HTMLDivElement>(null)
  const Demo = demos[name]

  const change = (next: Record<string, unknown>) => {
    setValues(next)
    if (crashed) {
      setCrashed(false)
      setRevision((current) => current + 1)
    }
  }
  // Playing again is a fresh mount, so an animation that runs once on load or on view runs once more.
  const replay = () => {
    setCrashed(false)
    setRevision((current) => current + 1)
  }
  const newTab = `/preview/${name}#${encodeURIComponent(JSON.stringify({ values, background, theme }))}`

  return (
    <div className="space-y-12 xl:grid xl:grid-cols-[minmax(0,1fr)_17rem] xl:gap-x-10 xl:space-y-0">
      <div className="min-w-0 space-y-6">
        {header}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {code && (
              <div role="group" aria-label="View" className={segmentedList}>
                {(['Preview', 'Code'] as const).map((option) => (
                  <button key={option} type="button" aria-pressed={option === view} onClick={() => setView(option)} className={segmentedItem}>
                    {option}
                  </button>
                ))}
              </div>
            )}
            <div hidden={view !== 'Preview'} className="ml-auto">
              <div role="group" aria-label="Preview size" className="flex gap-1 rounded-lg border border-border bg-surface p-1">
                {views.map(([label, icon]) => (
                  <Tooltip key={label} label={label}>
                    <button type="button" aria-label={label} aria-pressed={label === device} onClick={() => setDevice(label)} className={tool}>
                      <Icon name={icon} />
                    </button>
                  </Tooltip>
                ))}
                <span aria-hidden="true" className="mx-0.5 w-px bg-border" />
                <Tooltip label={`${other[0].toUpperCase()}${other.slice(1)} theme`}>
                  <button type="button" aria-label={`Switch preview to ${other} theme`} onClick={() => setTheme(other)} className={tool}>
                    <Icon name={other === 'dark' ? 'moon' : 'sun'} />
                  </button>
                </Tooltip>
                <Tooltip label="Replay animation">
                  <button type="button" aria-label="Replay animation" onClick={replay} className={tool}>
                    <Icon name="replay" />
                  </button>
                </Tooltip>
                <Tooltip label="Open in a new tab" side="top-end">
                  <a href={newTab} target="_blank" rel="noreferrer" aria-label="Open preview in a new tab" className={tool}>
                    <Icon name="open" />
                  </a>
                </Tooltip>
                <Tooltip label="Full screen" side="top-end">
                  <button type="button" aria-label="Full screen" onClick={() => stage.current?.requestFullscreen?.()} className={tool}>
                    <Icon name="expand" />
                  </button>
                </Tooltip>
              </div>
            </div>
          </div>
          <div hidden={view !== 'Code'}>{code}</div>
          {/* A frame inside a frame, around the component. */}
          <div hidden={view !== 'Preview'} className="rounded-xl border border-border bg-surface p-2 shadow-sm">
            <div
              ref={stage}
              data-testid="stage"
              {...(scrolls && device === 'Desktop' && { role: 'region', 'aria-label': 'Scrollable preview', tabIndex: 0 })}
              data-background={background}
              className={`rounded-lg border border-border ${scrolls && device === 'Desktop' ? 'block h-[28rem] overflow-y-auto' : 'grid min-h-96 place-items-center overflow-hidden'} ${device === 'Desktop' ? `p-8 ${backgrounds[background]}` : 'bg-code p-3'}`}
            >
              {device === 'Desktop' ? (
                // Only this wrapper takes the theme, so the stage and its background keep the site's look.
                <div data-testid="theme-scope" className={`contents ${theme ?? ''}`}>
                  <PreviewBoundary key={revision} onCrash={() => setCrashed(true)}>
                    <Demo {...values} />
                  </PreviewBoundary>
                </div>
              ) : (
                <DeviceFrame key={revision} name={name} device={device} values={values} background={background} theme={theme} />
              )}
            </div>
          </div>
        </div>
      </div>

      <aside aria-label="Customize" className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <div className="no-scrollbar space-y-2 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:p-0.5">
          <h2 className="pb-1 text-xs font-semibold tracking-widest text-muted uppercase">Customize</h2>
          <div className={controlRow}>
            <span>Background</span>
            <div role="group" aria-label="Preview background" className="flex gap-0.5">
              {(Object.keys(backgrounds) as Background[]).map((option) => (
                <button key={option} type="button" aria-pressed={option === background} onClick={() => setBackground(option)} className={`${segmentedItem} text-xs`}>
                  {option}
                </button>
              ))}
            </div>
          </div>
          <form aria-label="Controls" onSubmit={(e) => e.preventDefault()} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {controls.map((control) => (
              <ControlField key={control.prop} control={control} value={values[control.prop]} onChange={(value) => change({ ...values, [control.prop]: value })} />
            ))}
          </form>
          <div className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            <div className={controlRow}>
              <span>Copy code</span>
              <CopyButton text={toJsx(componentName, controls, values, props, snippet)} label="Copy configuration" />
            </div>
            <button type="button" onClick={() => change(defaults())} className={`${controlRow} justify-center! font-medium transition-colors hover:bg-fg/10`}>
              Reset
            </button>
          </div>
        </div>
      </aside>

      <div className="min-w-0 space-y-12 xl:col-start-1 xl:pt-12">{children}</div>
    </div>
  )
}
