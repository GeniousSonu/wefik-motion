'use client'

import { useEffect, useRef, useState } from 'react'
import { useFinePointer } from '@/hooks/wefik/use-fine-pointer'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

type Point = { x: number; y: number }

export function shouldSpawn(last: Point | null, next: Point, spacing: number): boolean {
  return !last || Math.hypot(next.x - last.x, next.y - last.y) >= spacing
}

export type ImageTrailProps = React.ComponentProps<'div'> & {
  images: string[]
  /** Pointer travel between pictures, in pixels. */
  spacing?: number
  /** How long each picture stays, in milliseconds. */
  lifetime?: number
  /** Most pictures on screen at once. */
  max?: number
  /** Width of each picture in pixels. */
  size?: number
  /** Largest random tilt in degrees; 0 keeps them upright. */
  rotation?: number
}

const still = ['left-[12%] top-[18%] -rotate-6', 'left-[40%] top-[34%] rotate-3', 'left-[64%] top-[14%] -rotate-2']
const picture = 'pointer-events-none absolute rounded-lg shadow-xl'
/** A steady pseudo-random tilt for each picture, between -max and max. */
const tilt = (id: number, max: number) => (((id * 37) % 21) / 10 - 1) * max
const hide = (event: React.SyntheticEvent<HTMLImageElement>) => {
  event.currentTarget.style.display = 'none'
}

export function ImageTrail({ images, spacing = 80, lifetime = 800, max = 8, size = 128, rotation = 0, className, children, onPointerMove, ...props }: ImageTrailProps) {
  const finePointer = useFinePointer()
  const motionSafe = useMotionSafe()
  const trails = finePointer && motionSafe
  const [trail, setTrail] = useState<(Point & { id: number; src: string })[]>([])
  const last = useRef<Point | null>(null)
  const count = useRef(0)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  return (
    <div
      {...props}
      className={cn('relative isolate overflow-hidden', className)}
      onPointerMove={(event) => {
        onPointerMove?.(event)
        if (!trails || !images.length || event.pointerType === 'touch') return
        const box = event.currentTarget.getBoundingClientRect()
        const next = { x: event.clientX - box.left, y: event.clientY - box.top }
        if (!shouldSpawn(last.current, next, spacing)) return
        last.current = next
        const id = count.current++
        setTrail((current) => [...current, { ...next, id, src: images[id % images.length] }].slice(-max))
        const timer = setTimeout(() => {
          timers.current.delete(timer)
          setTrail((current) => current.filter((entry) => entry.id !== id))
        }, lifetime)
        timers.current.add(timer)
      }}
    >
      {trails
        ? trail.map((entry) => (
            <img key={entry.id} src={entry.src} alt="" onError={hide} className={cn(picture, '-translate-x-1/2 -translate-y-1/2')} style={{ left: entry.x, top: entry.y, width: size, rotate: `${tilt(entry.id, rotation)}deg` }} />
          ))
        : images.slice(0, still.length).map((src, index) => <img key={index} src={src} alt="" onError={hide} className={cn(picture, '-z-10', still[index])} style={{ width: size }} />)}
      {children}
    </div>
  )
}
