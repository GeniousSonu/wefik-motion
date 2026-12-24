'use client'

import { useEffect, useRef, useState } from 'react'
import { Icon } from '@/components/docs/icons'
import type { Unfolded } from './unfold'

const load = () => import('./unfold')
const names = ['Surfaces', 'Words', 'Motion']
const control = 'min-h-11 rounded-3xl px-4 text-sm font-medium transition-opacity hover:opacity-80'

/**
 * Takes the page apart into three layers, as they lie in the logo, and folds it back. It works on a copy in a dialog,
 * so the page underneath is never changed. Nothing of it is downloaded before someone reaches for the button.
 */
export function Unfold({ className }: { className: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLInputElement>(null)
  const scene = useRef<Unfolded | null>(null)
  const [folded, setFolded] = useState(false)

  const closed = () => {
    scene.current?.stop()
    scene.current = null
    dialog.current?.close()
    setFolded(false)
  }
  const open = async () => {
    const { unfold, APART } = await load()
    if (!dialog.current || !stage.current || dialog.current.open) return
    // Shut by the browser, and pressed again before it said so.
    if (scene.current) closed()
    dialog.current.showModal()
    stage.current.focus({ preventScroll: true })
    scene.current = unfold(stage.current, {
      onPlace: (place) => {
        if (!slider.current) return
        slider.current.value = String(place)
        slider.current.setAttribute('aria-valuetext', place < 0.08 ? 'The page' : place < 0.75 ? 'Taken apart' : 'The mark')
      },
      onClosed: closed,
    })
    scene.current.to(APART)
  }
  // Another window size is another page, and so is another address.
  useEffect(() => {
    const leave = () => scene.current && closed()
    window.addEventListener('resize', leave)
    return () => {
      window.removeEventListener('resize', leave)
      scene.current?.stop()
      scene.current = null
    }
  }, [])

  return (
    <>
      <button type="button" onClick={open} onPointerEnter={load} onFocus={load} className={`unfold-button ${className}`}>
        Unfold this page
      </button>
      <dialog
        ref={dialog}
        aria-label="This page, unfolded"
        className="unfold"
        onCancel={(event) => {
          // Escape folds the page back first. Pressed again on the way, it is gone at once.
          if (!scene.current) return
          event.preventDefault()
          scene.current.close()
        }}
        // This comes a moment after closing. By then it may be open again, and that one must not be shut.
        onClose={(event) => !event.currentTarget.open && scene.current && closed()}
      >
        <div ref={stage} role="group" tabIndex={0} aria-label="The page in three layers: surfaces, words and motion. Drag or use the arrow keys to turn it." className="unfold-stage">
          <div data-scene aria-hidden="true">
            {names.map((name) => (
              <div key={name} data-plate>
                <div data-sheet inert />
                <div data-edge />
                <div data-tint />
                <span data-label />
              </div>
            ))}
          </div>
          <p data-title aria-hidden="true" className="unfold-name">
            Wefik
          </p>
        </div>
        <div className="unfold-bar">
          <label className="flex min-h-11 grow basis-full items-center sm:basis-0 gap-3 text-sm">
            <span className="whitespace-nowrap">Page</span>
            <input ref={slider} type="range" min={0} max={1} step={0.001} defaultValue={0} aria-label="Unfold" onChange={(event) => scene.current?.hold(Number(event.target.value))} className="min-w-0 grow" />
            <span className="whitespace-nowrap">Mark</span>
          </label>
          <button
            type="button"
            onClick={async () => {
              const { APART, MARK } = await load()
              scene.current?.to(folded ? APART : MARK)
              setFolded(!folded)
            }}
            className={`${control} bg-fg text-bg`}
          >
            {folded ? 'Take it apart' : 'Fold into our mark'}
          </button>
          <button type="button" aria-label="Back to the page" onClick={() => scene.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-full bg-raised transition-opacity hover:opacity-80">
            <Icon name="close" />
          </button>
        </div>
      </dialog>
    </>
  )
}
