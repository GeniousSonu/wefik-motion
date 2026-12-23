'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

const css = `
.wefik-lb-grid { display: grid; gap: var(--lb-gap, 8px); grid-template-columns: repeat(var(--lb-cols, 3), 1fr); }
.wefik-lb-thumb { position: relative; overflow: hidden; cursor: pointer; border-radius: var(--lb-radius, 8px); background: rgba(0,0,0,0.05); aspect-ratio: 1; }
.wefik-lb-thumb:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }
.wefik-lb-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; transition: transform 0.35s cubic-bezier(0.22,1,0.36,1), opacity 0.2s; }
@media (hover: hover) { .wefik-lb-thumb:hover img { transform: scale(1.06); } }
.wefik-lb-dialog { position: fixed; inset: 0; margin: 0; padding: 0; border: none; max-width: 100vw; max-height: 100dvh; width: 100%; height: 100%; background: transparent; }
.wefik-lb-dialog::backdrop { background: rgba(0,0,0,0.9); }
.wefik-lb-overlay { display: flex; align-items: center; justify-content: center; width: 100%; height: 100%; position: relative; }
.wefik-lb-img-wrap { max-width: min(90vw, 1200px); max-height: 85dvh; display: flex; align-items: center; justify-content: center; }
.wefik-lb-img-wrap img { max-width: 100%; max-height: 85dvh; border-radius: 8px; object-fit: contain; display: block; }
.wefik-lb-close { position: absolute; top: 16px; right: 16px; width: 40px; height: 40px; border-radius: 50%; background: rgba(255,255,255,0.1); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; z-index: 1; }
.wefik-lb-close:hover, .wefik-lb-close:focus-visible { background: rgba(255,255,255,0.2); outline: 2px solid white; outline-offset: 2px; }
.wefik-lb-prev, .wefik-lb-next { position: absolute; top: 50%; transform: translateY(-50%); width: 44px; height: 44px; border-radius: 50%; background: rgba(255,255,255,0.1); border: none; color: white; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.wefik-lb-prev { left: 16px; }
.wefik-lb-next { right: 16px; }
.wefik-lb-prev:hover, .wefik-lb-next:hover, .wefik-lb-prev:focus-visible, .wefik-lb-next:focus-visible { background: rgba(255,255,255,0.22); outline: 2px solid white; outline-offset: 2px; }
.wefik-lb-counter { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); color: rgba(255,255,255,0.7); font-size: 0.8rem; }
@media (prefers-reduced-motion: reduce) { .wefik-lb-thumb img { transition: none; } }
`

const X = () => <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="M2 2l12 12M14 2 2 14" /></svg>
const ChevL = () => <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 1 2 8l6 7" /></svg>
const ChevR = () => <svg width="10" height="16" viewBox="0 0 10 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M2 1l6 7-6 7" /></svg>

export type LightboxImage = {
  src: string
  alt: string
  /** Thumbnail URL, falls back to src. */
  thumb?: string
}

export type LightboxGalleryProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** Images to display in the gallery. */
  images: LightboxImage[]
  /** Number of columns. */
  columns?: number
  /** Gap between thumbnails in px. */
  gap?: number
  /** Corner radius of thumbnails in px. */
  radius?: number
}

export function LightboxGallery({
  images,
  columns = 3,
  gap = 8,
  radius = 8,
  className,
  style,
  ...props
}: LightboxGalleryProps) {
  const [open, setOpen] = useState<number | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const prevActive = useRef<HTMLElement | null>(null)

  const show = useCallback((index: number) => {
    prevActive.current = document.activeElement as HTMLElement
    setOpen(index)
  }, [])

  const close = useCallback(() => {
    setOpen(null)
    prevActive.current?.focus()
  }, [])

  const prev = useCallback(() => setOpen((i) => (i === null ? null : (i - 1 + images.length) % images.length)), [images.length])
  const next = useCallback(() => setOpen((i) => (i === null ? null : (i + 1) % images.length)), [images.length])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open !== null) {
      if (!dialog.open) dialog.showModal()
    } else {
      if (dialog.open) dialog.close()
    }
  }, [open])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    const onCancel = (e: Event) => { e.preventDefault(); close() }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
    }
    dialog.addEventListener('cancel', onCancel)
    dialog.addEventListener('keydown', onKeyDown)
    return () => {
      dialog.removeEventListener('cancel', onCancel)
      dialog.removeEventListener('keydown', onKeyDown)
    }
  }, [close, prev, next])

  return (
    <>
      <style href="wefik-lightbox-gallery" precedence="default">{css}</style>
      <div
        {...props}
        data-slot="lightbox-gallery"
        className={cn('wefik-lb-grid', className)}
        style={{ '--lb-cols': columns, '--lb-gap': `${gap}px`, '--lb-radius': `${radius}px`, ...style } as React.CSSProperties}
      >
        {images.map((img, i) => (
          <button
            key={i}
            className="wefik-lb-thumb"
            aria-label={`Open ${img.alt}`}
            onClick={() => show(i)}
          >
            <img src={img.thumb ?? img.src} alt={img.alt} loading="lazy" />
          </button>
        ))}
      </div>

      <dialog ref={dialogRef} className="wefik-lb-dialog" aria-label="Image lightbox" onClick={(e) => { if (e.target === dialogRef.current) close() }}>
        {open !== null && (
          <div className="wefik-lb-overlay">
            <div className="wefik-lb-img-wrap">
              <img src={images[open].src} alt={images[open].alt} />
            </div>
            <button className="wefik-lb-close" aria-label="Close lightbox" onClick={close}><X /></button>
            {images.length > 1 && (
              <>
                <button className="wefik-lb-prev" aria-label="Previous image" onClick={prev}><ChevL /></button>
                <button className="wefik-lb-next" aria-label="Next image" onClick={next}><ChevR /></button>
                <p className="wefik-lb-counter">{open + 1} / {images.length}</p>
              </>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}
