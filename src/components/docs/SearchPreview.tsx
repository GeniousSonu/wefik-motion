'use client'

import { useEffect, useRef, useState } from 'react'
import { demos } from '@/catalog/demos'
import type { SearchItem } from '@/lib/search'
import { labelOf } from '@/lib/search'
import { Icon } from './icons'
import { PreviewBoundary } from './PreviewBoundary'

/** How long a row has to be the chosen one before it is started, in ms. Holding an arrow key starts nothing. */
const REST = 110

type Start = { defaults: Record<string, unknown>; fill?: boolean }
let starts: Promise<Record<string, Start>> | undefined
/** Asked for once. After a failure the next preview asks again. */
const loadStarts = () =>
  (starts ??= fetch('/previews.json')
    .then((response) => response.json())
    .catch(() => {
      starts = undefined
      return {}
    }))

/** A whole section or page, at the size of a desktop and scaled down to the pane. */
function Page({ name }: { name: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [room, setRoom] = useState(0)
  useEffect(() => {
    const element = box.current
    if (!element || typeof ResizeObserver === 'undefined') return
    const sizes = new ResizeObserver(() => setRoom(element.clientWidth))
    sizes.observe(element)
    return () => sizes.disconnect()
  }, [])
  return (
    <div ref={box} className="relative size-full self-start overflow-hidden">
      {room > 0 && <iframe title="Preview" tabIndex={-1} src={`/preview/${name}`} className="absolute top-0 left-0 block h-[900px] w-[1280px] origin-top-left border-0" style={{ transform: `scale(${room / 1280})` }} />}
    </div>
  )
}

/** The chosen result, running beside the list. */
export default function SearchPreview({ item }: { item: SearchItem }) {
  const [shown, setShown] = useState(item)
  useEffect(() => {
    const timer = setTimeout(() => setShown(item), REST)
    return () => clearTimeout(timer)
  }, [item])

  const [all, setAll] = useState<Record<string, Start> | null>(null)
  useEffect(() => {
    let here = true
    void loadStarts().then((found) => here && setAll(found))
    return () => {
      here = false
    }
  }, [])

  const Demo = shown.live ? demos[shown.name] : undefined
  const start = all?.[shown.name]
  const page = shown.category === 'blocks' || shown.category === 'landing-pages'
  return (
    // A picture, not a control: the keyboard stays in the search box.
    <div inert aria-hidden="true" className="flex h-full min-w-0 flex-col">
      <div data-preview key={shown.name} className="search-stage @container stage-glow grid min-h-0 flex-1 basis-0 grid-cols-[minmax(0,1fr)] grid-rows-[minmax(0,1fr)] place-items-center overflow-hidden rounded-xl border border-border bg-code">
        {Demo && !all ? (
          <span className="preview-wait" />
        ) : Demo ? (
          <div className={`grid size-full grid-cols-[minmax(0,1fr)] place-items-center overflow-hidden ${start?.fill ? 'grid-rows-[minmax(0,1fr)]' : 'p-6'}`}>
            <PreviewBoundary>
              <Demo {...start?.defaults} />
            </PreviewBoundary>
          </div>
        ) : page ? (
          <Page name={shown.name} />
        ) : (
          <span className="grid justify-items-center gap-5 p-8 text-center">
            <Icon name={shown.category} className="size-7 text-muted" />
            <span className="font-display text-4xl leading-none font-extrabold text-balance uppercase">{shown.title}</span>
          </span>
        )}
      </div>
      <div className="px-1 pt-3">
        <p className="flex items-baseline justify-between gap-3">
          <span className="font-semibold">{shown.title}</span>
          <span className="shrink-0 text-xs text-muted">{labelOf(shown.category)}</span>
        </p>
        <p className="mt-1 line-clamp-2 min-h-10 text-sm text-pretty text-muted">{shown.description}</p>
      </div>
    </div>
  )
}
