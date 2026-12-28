'use client'

import { useEffect, useRef, useState } from 'react'
import { CopyButton } from './CopyButton'
import { Icon } from './icons'
import { ResizeHandle } from './ResizeHandle'
import { segmentedItem, segmentedList } from './segmented-styles'
import { Tooltip } from './Tooltip'

const screens = { desktop: { label: 'Desktop', width: 1280, height: 800 }, phone: { label: 'Phone', width: 375, height: 812 } } as const
const tool = 'grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg'
/** The tallest the preview gets on the page, in pixels: the height of a background's stage. */
const TALLEST = 560

/**
 * A block in a window of a real screen size, scaled down to fit, so its breakpoints behave as they would there.
 * The desktop one can be dragged narrower: the window inside takes the screen width that goes with it.
 */
export function BlockPreview({ name }: { name: string }) {
  const [screen, setScreen] = useState<keyof typeof screens>('desktop')
  const slot = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  // A new key is a fresh window, so whatever plays on load plays again.
  const [revision, setRevision] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const path = `/preview/${name}`
  // Null is all the room there is.
  const [dragged, setDragged] = useState<number | null>(null)
  const [dragging, setDragging] = useState(false)

  useEffect(() => {
    const element = slot.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const sizes = new ResizeObserver(() => setRoom(element.clientWidth))
    sizes.observe(element)
    return () => sizes.disconnect()
  }, [])

  const { width, height } = screens[screen]
  const scale = Math.min(1, TALLEST / height, room ? room / width : 1)
  const desktop = screen === 'desktop'
  const narrowed = desktop && dragged !== null
  // The desktop window fills the column, like a background's stage; the phone keeps its own shape.
  const shown = narrowed ? dragged : desktop && room ? room : width * scale
  // At full width the window is as wide as its column by itself. A number would hold a narrowing page open until
  // the browser has measured again, which Safari does late.
  // The server does not know the width. Until it is measured the window keeps its shape in whatever room there is,
  // so the page is never wider than the screen and nothing jumps when the measuring is done.
  const unmeasured = desktop && !room

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <div role="group" aria-label="Screen size" className={segmentedList}>
          {(Object.keys(screens) as (keyof typeof screens)[]).map((option) => (
            <Tooltip key={option} label={screens[option].label}>
              <button type="button" aria-label={screens[option].label} aria-pressed={option === screen} onClick={() => {
                setScreen(option)
                setDragged(null)
              }} className={segmentedItem}>
                <Icon name={option} />
              </button>
            </Tooltip>
          ))}
        </div>
        <div role="group" aria-label="Preview tools" className="flex gap-1 rounded-lg border border-border bg-surface p-1">
          <Tooltip label="Replay animation">
            <button type="button" aria-label="Replay animation" onClick={() => setRevision((current) => current + 1)} className={tool}>
              <Icon name="replay" />
            </button>
          </Tooltip>
          <CopyButton
            text={() => `${location.origin}${path}`}
            label="Copy share link"
            hint="Copy share link"
            icon="link"
            side="top"
            className={tool}
            // Where the clipboard is blocked, the link can still be copied by hand.
            onFail={(link) => window.prompt('Copy this link', link)}
          />
          <Tooltip label="Open in a new tab" side="top-end">
            <a href={path} target="_blank" rel="noreferrer" aria-label="Open preview in a new tab" className={tool}>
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
      <div ref={slot} className="relative" style={unmeasured ? { aspectRatio: `${width} / ${height}`, maxHeight: TALLEST } : { height: height * scale }}>
        {/* The room the window has left, with the width of the screen it now shows. */}
        {narrowed && (
          <div className="absolute inset-0 flex items-end justify-end overflow-hidden rounded-xl border border-border bg-raised px-3 pb-2">
            <output className="font-mono text-xs text-muted">{Math.round(shown / scale)}px</output>
          </div>
        )}
        <div ref={stage} className={`relative overflow-hidden rounded-xl border border-border bg-code ${desktop ? '' : 'mx-auto'}`} style={unmeasured ? { width: '100%', height: '100%' } : { width: desktop && !narrowed ? '100%' : shown, maxWidth: '100%', height: height * scale }}>
          <span aria-hidden="true" className="preview-wait absolute inset-0" />
          <iframe key={revision} title="Block preview" src={path} className="relative block origin-top-left border-0" style={{ width: Math.round(shown / scale), height, transform: `scale(${scale})` }} />
        </div>
        {desktop && (
          <ResizeHandle
            className={dragging ? '' : 'transition-[left] duration-300'}
            style={{ left: narrowed ? `min(100%, ${dragged}px)` : '100%', marginLeft: 6 }}
            onDragChange={setDragging}
            bounds={() => {
              // All the room the window can have: the slot itself.
              const max = Math.floor(slot.current!.clientWidth)
              return { width: narrowed ? Math.min(dragged, max) : max, max }
            }}
            onResize={(next, max) => setDragged(next >= max ? null : next)}
          />
        )}
      </div>
    </div>
  )
}
