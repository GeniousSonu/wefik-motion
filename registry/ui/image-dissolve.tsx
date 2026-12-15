'use client'

import { useEffect, useImperativeHandle, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { cn } from '@/lib/utils'

const fragment = `
precision mediump float;
uniform sampler2D u_from;
uniform sampler2D u_to;
uniform float u_progress;
uniform float u_grain;
uniform float u_from_aspect;
uniform float u_to_aspect;
uniform vec2 u_resolution;
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
vec2 cover(vec2 uv, float image, float box) {
  vec2 scale = image > box ? vec2(box / image, 1.0) : vec2(1.0, image / box);
  return (uv - 0.5) * scale + 0.5;
}
void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float box = u_resolution.x / u_resolution.y;
  float n = noise(uv * vec2(box, 1.0) * u_grain);
  float amount = smoothstep(n - 0.05, n + 0.05, u_progress * 1.1 - 0.05);
  gl_FragColor = mix(texture2D(u_from, cover(uv, u_from_aspect, box)), texture2D(u_to, cover(uv, u_to_aspect, box)), amount);
}
`

/** 0 as the element's top enters from below, 1 once it reaches the top of the view, so the change finishes while it can still be seen. */
export function scrollProgress(rectTop: number, viewportHeight: number): number {
  if (viewportHeight <= 0) return 1
  return Math.min(1, Math.max(0, (viewportHeight - rectTop) / viewportHeight))
}

/** The nearest ancestor that scrolls on its own, or null when the page does the scrolling. */
function scrollParent(element: HTMLElement): HTMLElement | null {
  for (let parent = element.parentElement; parent; parent = parent.parentElement) {
    if (/auto|scroll|overlay/.test(getComputedStyle(parent).overflowY)) return parent
  }
  return null
}

type Textures = { u_from: HTMLImageElement; u_to: HTMLImageElement }

function DissolveCanvas({ textures, progress, grain }: { textures: Textures; progress: number; grain: number }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { supported } = useShaderCanvas(canvas, {
    fragment,
    textures: textures as unknown as Record<string, TexImageSource>,
    active: false,
    uniforms: () => ({
      u_progress: progress,
      u_grain: grain,
      u_from_aspect: textures.u_from.width / textures.u_from.height,
      u_to_aspect: textures.u_to.width / textures.u_to.height,
    }),
  })
  return <canvas ref={canvas} aria-hidden="true" className={cn('absolute inset-0 size-full', !supported && 'hidden')} />
}

export type ImageDissolveProps = Omit<React.ComponentProps<'div'>, 'children'> & {
  /** Images must be on the same origin or served with CORS headers for the dissolve. */
  from: string
  to: string
  alt: string
  /** Fineness of the noise. */
  grain?: number
  /** 0 to 1. Without it, the dissolve follows scrolling: the nearest scrolling box, or the page. */
  progress?: number
}

export function ImageDissolve({ from, to, alt, grain = 40, progress, className, ref, ...props }: ImageDissolveProps) {
  const root = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => root.current!, [])
  // A picture that fails is hidden, rather than shown as the browser's broken-image icon.
  const [broken, setBroken] = useState<string[]>([])
  const fail = (src: string) => setBroken((current) => [...current, src])
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root)
  const [scrolled, setScrolled] = useState(0)
  const [loaded, setLoaded] = useState<{ key: string; textures: Textures } | null>(null)
  const follows = motionSafe && progress === undefined
  const amount = motionSafe ? (progress ?? scrolled) : 1
  const key = `${from}\n${to}`

  useEffect(() => {
    let cancelled = false
    const load = (src: string) =>
      new Promise<HTMLImageElement>((done, fail) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.onload = () => done(image)
        image.onerror = fail
        image.src = src
      })
    Promise.all([load(from), load(to)]).then(
      ([u_from, u_to]) => !cancelled && setLoaded({ key: `${from}\n${to}`, textures: { u_from, u_to } }),
      () => {}, // the plain <img> pair stays in place
    )
    return () => {
      cancelled = true
    }
  }, [from, to])

  useEffect(() => {
    if (!follows) return
    // Inside a scrolling box, the box is the viewport. Otherwise the window is.
    const scroller = scrollParent(root.current!)
    const update = () => {
      const box = root.current!.getBoundingClientRect()
      if (!scroller) return setScrolled(scrollProgress(box.top, window.innerHeight))
      setScrolled(scrollProgress(box.top - scroller.getBoundingClientRect().top, scroller.clientHeight))
    }
    // One last measurement as it leaves, so a fast scroll past ends fully dissolved or fully hidden, not part-way.
    update()
    if (!onScreen) return
    const target: HTMLElement | Window = scroller ?? window
    target.addEventListener('scroll', update, { passive: true })
    return () => target.removeEventListener('scroll', update)
  }, [follows, onScreen])

  return (
    <div {...props} ref={root} className={cn('relative aspect-[3/2] overflow-hidden', className)}>
      <img key={`from-${from}`} src={from} alt="" onError={() => fail(from)} className="absolute inset-0 size-full object-cover" style={{ opacity: broken.includes(from) ? 0 : 1 }} />
      <img key={`to-${to}`} src={to} alt={alt} onError={() => fail(to)} className="absolute inset-0 size-full object-cover" style={{ opacity: broken.includes(to) ? 0 : amount }} />
      {loaded?.key === key && <DissolveCanvas key={key} textures={loaded.textures} progress={amount} grain={grain} />}
    </div>
  )
}
