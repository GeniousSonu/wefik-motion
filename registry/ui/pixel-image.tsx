'use client'

import { useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { cn } from '@/lib/utils'
import { onFrame } from '@/lib/wefik/wasp'

/** Block sizes in pixels, each half the one before, from coarse to sharp. */
export function pixelSteps(coarse: number): number[] {
  const steps: number[] = []
  for (let size = Math.max(Math.round(coarse), 2); size > 1; size = Math.floor(size / 2)) steps.push(size)
  return [...steps, 1]
}

export type PixelImageProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /** On the same address as the page, or served with CORS headers. */
  src: string
  alt: string
  /** What brings it into focus. "hover" goes back to blocks when the pointer leaves. */
  trigger?: 'view' | 'hover'
  /** Size of the first, largest blocks in pixels. */
  coarse?: number
  /** Seconds from the first blocks to the finished picture. */
  duration?: number
}

export function PixelImage({ src, alt, trigger = 'view', coarse = 64, duration = 1.4, className, onPointerEnter, onPointerLeave, onFocus, onBlur, ...props }: PixelImageProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const step = useRef(0)
  const [picture, setPicture] = useState<HTMLImageElement | null>(null)
  const [wanted, setWanted] = useState(false)
  const [sharp, setSharp] = useState(false)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)
  const clear = !motionSafe || (trigger === 'view' ? onScreen : wanted)

  useEffect(() => {
    let live = true
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.onload = () => live && setPicture(image)
    image.src = src
    return () => {
      live = false
    }
  }, [src])

  useEffect(() => {
    const element = canvas.current
    const context = element?.getContext('2d')
    if (!element || !context || !picture || !motionSafe) return
    const steps = pixelSteps(coarse)
    const small = document.createElement('canvas')
    const pen = small.getContext('2d')!
    const draw = () => {
      const width = (element.width = element.clientWidth)
      const height = (element.height = element.clientHeight)
      const block = steps[step.current]
      if (!width || !height || block === 1) return
      small.width = Math.max(Math.ceil(width / block), 1)
      small.height = Math.max(Math.ceil(height / block), 1)
      // Covers the box as object-fit does, but drawn tiny, so each pixel is the average of a block.
      const scale = Math.max(small.width / picture.width, small.height / picture.height)
      pen.drawImage(picture, (small.width - picture.width * scale) / 2, (small.height - picture.height * scale) / 2, picture.width * scale, picture.height * scale)
      context.imageSmoothingEnabled = false
      context.drawImage(small, 0, 0, small.width * block, small.height * block)
    }
    draw()
    const last = steps.length - 1
    const goal = clear ? last : 0
    const each = duration / last
    let time = 0
    const stop = onFrame((delta) => {
      if (step.current === goal) {
        setSharp(goal === last)
        return stop()
      }
      time += delta
      if (time < each) return
      time = 0
      // The canvas has to be back before the sharp picture is taken away.
      if (step.current === last) setSharp(false)
      step.current += goal > step.current ? 1 : -1
      draw()
    })
    return stop
  }, [picture, clear, coarse, duration, motionSafe])

  return (
    <div
      {...props}
      ref={root}
      data-slot="pixel-image"
      tabIndex={trigger === 'hover' ? 0 : props.tabIndex}
      onPointerEnter={(event) => {
        onPointerEnter?.(event)
        setWanted(true)
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event)
        setWanted(false)
      }}
      onFocus={(event) => {
        onFocus?.(event)
        setWanted(true)
      }}
      onBlur={(event) => {
        onBlur?.(event)
        setWanted(false)
      }}
      className={cn('relative overflow-hidden', className)}
    >
      {/* The real picture is always there for screen readers, saving and search; the blocks lie over it. */}
      <img src={src} alt={alt} className={cn('size-full object-cover', picture && motionSafe && !sharp && 'opacity-0')} />
      <canvas ref={canvas} aria-hidden="true" className={cn('absolute inset-0 size-full', (sharp || !motionSafe) && 'hidden')} />
    </div>
  )
}
