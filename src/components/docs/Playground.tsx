'use client'

import { useRef, useState, ViewTransition } from 'react'
import { demos } from '@/catalog/demos'
import type { Control, PropDoc, Snippet } from '@/catalog/types'
import { stageBackground } from '@/lib/preview-config'
import { toJsx } from '@/lib/to-jsx'
import { controlRow } from './control-row'
import { ControlField } from './ControlField'
import { CopyButton } from './CopyButton'
import { ContentPreview, type PreviewDevice } from './ContentPreview'
import { DeviceFrame } from './DeviceFrame'
import { Icon } from './icons'
import { PreviewBoundary } from './PreviewBoundary'
import { ResizeHandle } from './ResizeHandle'
import { SelectRow } from './SelectRow'
import { Tooltip } from './Tooltip'
import { segmentedItem, segmentedList } from './segmented-styles'

/** Dashed lines, 40px apart, as a mask: the colour comes from the layer it is cut from, so it follows the theme. */
const dashedGrid = `url("data:image/svg+xml,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='40' height='40'><path d='M39.5 0V40M0 39.5H40' stroke='black' stroke-width='1' stroke-dasharray='4 4' fill='none'/></svg>")}")`

const tool = 'grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg aria-pressed:bg-raised aria-pressed:text-fg'

export function Playground({
  name,
  componentName,
  controls,
  props,
  snippet,
  scrolls,
  fill,
  contentPreview,
  presets,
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
  /** The demo fills the whole stage. */
  fill?: boolean
  /** Backgrounds: adds views that put the demo behind a sample page, in a browser window or on a phone. */
  contentPreview?: boolean
  /** Named starting points, shown as a list above the controls. */
  presets?: { name: string; values: Record<string, unknown> }[]
  /** Shown in place of the preview under "Code". */
  code?: React.ReactNode
  /** The page's title, above the preview. */
  header?: React.ReactNode
  /** The rest of the page, below the preview. */
  children?: React.ReactNode
}) {
  const defaults = () => Object.fromEntries(controls.map((control) => [control.prop, control.default]))
  const [values, setValues] = useState<Record<string, unknown>>(defaults)
  // A new key gives a crashed preview a fresh start as soon as any value changes.
  const [revision, setRevision] = useState(0)
  const [crashed, setCrashed] = useState(false)
  const [view, setView] = useState<'Preview' | 'Code'>('Preview')
  // Null is the live component at full width; a number is a window of that width, so breakpoints fire as on a screen that size.
  const [width, setWidth] = useState<number | null>(null)
  const [device, setDevice] = useState<'background' | PreviewDevice>('background')
  const framed = Boolean(contentPreview) && device !== 'background'
  const resized = width !== null && !framed
  const [dragging, setDragging] = useState(false)
  // The stage is the card that narrows; the slot is the room it has, which never changes size.
  const stage = useRef<HTMLDivElement>(null)
  const slot = useRef<HTMLDivElement>(null)
  const Demo = demos[name]

  // A preset is the defaults with its own values on top, so picking one never keeps what the last one changed.
  const withPreset = (preset: { values: Record<string, unknown> }) => ({ ...defaults(), ...preset.values })
  const matching = presets?.find((preset) => Object.entries(withPreset(preset)).every(([key, value]) => values[key] === value))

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
  // All the room is the live component again; anything narrower is a window of that width.
  const resize = (next: number, max: number) => setWidth(next >= max ? null : next)
  // The link opens this preview on its own, with the settings as they are now.
  const newTab = `/preview/${name}#${encodeURIComponent(JSON.stringify({ values }))}`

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
            <div hidden={view !== 'Preview'} className="ml-auto flex flex-wrap items-center gap-2">
              {contentPreview && (
                <div role="group" aria-label="Preview with content" className={segmentedList}>
                  {([['background', 'Background', 'image'], ['desktop', 'Desktop', 'desktop'], ['phone', 'Phone', 'phone']] as const).map(([option, label, icon]) => (
                    <Tooltip key={option} label={label}>
                      <button type="button" aria-label={label} aria-pressed={option === device} onClick={() => setDevice(option)} className={segmentedItem}>
                        <Icon name={icon} />
                      </button>
                    </Tooltip>
                  ))}
                </div>
              )}
              <div role="group" aria-label="Preview tools" className="flex gap-1 rounded-lg border border-border bg-surface p-1">
                <Tooltip label="Replay animation">
                  <button type="button" aria-label="Replay animation" onClick={replay} className={tool}>
                    <Icon name="replay" />
                  </button>
                </Tooltip>
                <CopyButton
                  text={() => `${location.origin}${newTab}`}
                  label="Copy share link"
                  hint="Copy share link"
                  icon="link"
                  side="top"
                  className={tool}
                  // Where the clipboard is blocked, the link can still be copied by hand.
                  onFail={(link) => window.prompt('Copy this link', link)}
                />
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
          {/* The slot is all the room the preview has and never changes size. The card inside it narrows, and the room it leaves shows a dashed grid. */}
          <ViewTransition name={`stage-${name}`} share="grow" default="none">
          <div hidden={view !== 'Preview'} ref={slot} className="relative flex h-[26rem] sm:h-[32rem] xl:h-[35rem]">
            {/* The room behind the card, with its dashed grid: it only shows where the card has pulled back. */}
            {resized && (
              <div data-testid="full-size" aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-xl border border-border bg-raised">
                <div className="absolute inset-0 bg-border" style={{ maskImage: dashedGrid, WebkitMaskImage: dashedGrid }} />
              </div>
            )}
            <div
              ref={stage}
              data-testid="stage"
              data-preview
              {...(scrolls && !resized && { role: 'region', 'aria-label': 'Scrollable preview', tabIndex: 0 })}
              style={{ width: resized ? width : '100%', maxWidth: '100%' }}
              className={`@container relative h-full flex-none rounded-xl border border-border shadow-sm ${dragging ? '' : 'transition-[width] duration-300'} ${resized ? 'bg-code' : stageBackground} ${framed ? 'grid grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden p-4' : !resized ? (scrolls ? 'block overflow-y-auto p-8' : `grid place-items-center overflow-hidden ${fill ? 'grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] p-0' : 'p-8'}`) : 'overflow-hidden'}`}
            >
              {framed ? (
                <PreviewBoundary key={revision} onCrash={() => setCrashed(true)}>
                  <ContentPreview device={device as PreviewDevice}>
                    <Demo {...values} bare />
                  </ContentPreview>
                </PreviewBoundary>
              ) : !resized ? (
                <PreviewBoundary key={revision} onCrash={() => setCrashed(true)}>
                  <Demo {...values} />
                </PreviewBoundary>
              ) : (
                <DeviceFrame key={revision} name={name} values={values} />
              )}
            </div>
            {/* The width, in the room the card has left; it is simply cut off when there is none. */}
            {resized && (
              <div className={`pointer-events-none absolute inset-y-0 right-0 flex items-end overflow-hidden px-3 pb-2 ${dragging ? '' : 'transition-[left] duration-300'}`} style={{ left: width }}>
                <output className="font-mono text-xs whitespace-nowrap text-muted/70">{width}px</output>
              </div>
            )}
            {/* Just outside the card's right edge, taking no room: the box is the same size with or without it. */}
            {!framed && (
            <ResizeHandle
              className={dragging ? '' : 'transition-[left] duration-300'}
              style={{ left: resized ? `min(100%, ${width}px)` : '100%', marginLeft: 6 }}
              onDragChange={setDragging}
              bounds={() => {
                // All the room the card can have: the slot itself.
                const max = Math.floor(slot.current!.clientWidth)
                return { width: resized ? Math.min(width, max) : max, max }
              }}
              onResize={resize}
            />
            )}
          </div>
          </ViewTransition>
        </div>
      </div>

      <aside aria-label="Customize" className="xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <div className="no-scrollbar space-y-2 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto xl:p-0.5">
          <h2 className="pb-1 text-xs font-semibold tracking-widest text-muted uppercase">Customize</h2>
          <form aria-label="Controls" onSubmit={(e) => e.preventDefault()} className="grid gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {presets && presets.length > 0 && (
              <SelectRow
                control={{ type: 'select', prop: 'preset', label: 'Preset', options: presets.map((preset) => preset.name), default: presets[0].name }}
                value={matching?.name ?? 'Custom'}
                onChange={(next) => {
                  const preset = presets.find((item) => item.name === next)
                  if (preset) change(withPreset(preset))
                }}
              />
            )}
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
