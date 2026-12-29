'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { createProgram } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// One picture melts into the next. A field of slow noise, lifted where the next picture is bright, decides where it
// arrives first, so its highlights come through before its shadows. As the melt passes, the old picture is pulled
// away in the direction of travel and the new one settles in from the other side, with a thin line of light at the seam.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform sampler2D u_from;
uniform sampler2D u_to;
uniform float u_fromAspect;
uniform float u_toAspect;
uniform float u_progress;
uniform float u_direction;
uniform float u_scale;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), u.x), u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 5; i++) {
    sum += amp * noise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.02 + 3.1;
    amp *= 0.5;
  }
  return sum / 0.97;
}

// The picture fills the frame and is cropped to fit, like object-fit: cover.
vec2 cover(vec2 uv, float aspect) {
  float frame = u_resolution.x / u_resolution.y;
  vec2 scale = frame > aspect ? vec2(1.0, aspect / frame) : vec2(frame / aspect, 1.0);
  return clamp((uv - 0.5) * scale + 0.5, 0.0, 1.0);
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  float p = u_progress;

  float n = fbm(vec2(uv.x * aspect, uv.y) * u_scale + vec2(p * u_direction * 0.9, p * 0.3));
  float bright = dot(texture2D(u_to, cover(uv, u_toAspect)).rgb, vec3(0.299, 0.587, 0.114));
  float field = clamp(n * 0.7 + bright * 0.3, 0.0, 1.0);

  // The melt line runs from just above the highest field to just below the lowest, so it starts and ends clean.
  float soft = 0.12;
  float line = 1.0 - (p * (1.0 + 2.0 * soft) - soft);
  float m = smoothstep(line - soft, line + soft, field);

  vec2 pull = vec2(u_direction, 0.0);
  vec3 from = texture2D(u_from, cover(uv - pull * n * p * 0.3, u_fromAspect)).rgb;
  vec3 to = texture2D(u_to, cover(uv + pull * n * (1.0 - p) * 0.22, u_toAspect)).rgb;
  vec3 col = mix(from, to, m);
  col += m * (1.0 - m) * 0.5 * (0.6 + bright);
  gl_FragColor = vec4(col, 1.0);
}
`

export interface MorphGalleryItem {
  src: string
  alt: string
  /** A smaller copy for the thumbnail. The full image when left out. */
  thumb?: string
}

export interface MorphGalleryProps extends Omit<React.HTMLAttributes<HTMLElement>, 'onChange'> {
  items: readonly MorphGalleryItem[]
  /** Which image shows first. */
  defaultIndex?: number
  /** Past the last image comes the first again, and before the first the last. */
  loop?: boolean
  /** How long one picture takes to melt into the next, in seconds. */
  duration?: number
  /** How big the melting shapes are. Larger numbers make smaller, busier shapes. */
  scale?: number
  /** Show a row of thumbnails along the bottom, when there is room for it. */
  thumbnails?: boolean
  /** What a screen reader calls the gallery. */
  label?: string
  /** Called with the new index whenever the image changes. */
  onChange?: (index: number) => void
}

interface Scene {
  gl: WebGLRenderingContext
  textures: WebGLTexture[]
  aspects: number[]
  locate: (name: string) => WebGLUniformLocation | null
}

function Arrow({ name, disabled, onClick, className, path }: { name: string; disabled: boolean; onClick: () => void; className: string; path: string }) {
  return (
    <button
      type="button"
      aria-label={name}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'absolute top-1/2 z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full border border-white/25 bg-black/30 text-white shadow-lg shadow-black/20 backdrop-blur-md transition hover:bg-black/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:pointer-events-none disabled:opacity-25',
        className,
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </button>
  )
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export function MorphGallery({
  items,
  defaultIndex = 0,
  loop = true,
  duration = 1.4,
  scale = 3,
  thumbnails = true,
  label = 'Gallery',
  onChange,
  className,
  onKeyDown,
  ...props
}: MorphGalleryProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<Scene | null>(null)
  const motionSafe = useMotionSafe()
  const count = items.length
  const [index, setIndex] = useState(() => Math.min(Math.max(0, defaultIndex), Math.max(0, count - 1)))
  const [supported, setSupported] = useState(true)
  const [ready, setReady] = useState(false)
  // What the canvas shows: the picture it is leaving, the one it is going to, how far along it is, and which way.
  const shown = useRef({ from: index, to: index, progress: 1, direction: 1, start: 0, frame: 0 })
  const settings = useRef({ duration, scale })
  useEffect(() => {
    settings.current = { duration, scale }
  })

  const draw = useCallback(() => {
    const s = scene.current
    const node = canvas.current
    if (!s || !node) return
    const { gl, textures, aspects, locate } = s
    const ratio = Math.min(window.devicePixelRatio || 1, 2)
    const width = Math.max(1, Math.round(node.clientWidth * ratio))
    const height = Math.max(1, Math.round(node.clientHeight * ratio))
    if (node.width !== width || node.height !== height) {
      node.width = width
      node.height = height
      gl.viewport(0, 0, width, height)
    }
    const { from, to, progress, direction } = shown.current
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, textures[from])
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, textures[to])
    gl.uniform2f(locate('u_resolution'), width, height)
    gl.uniform1f(locate('u_fromAspect'), aspects[from])
    gl.uniform1f(locate('u_toAspect'), aspects[to])
    gl.uniform1f(locate('u_progress'), progress)
    gl.uniform1f(locate('u_direction'), direction)
    gl.uniform1f(locate('u_scale'), settings.current.scale)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }, [])

  // Load every picture into the GPU once. Until they are all in, the plain image underneath shows.
  const sources = items.map((item) => item.src).join('\n')
  useEffect(() => {
    const node = canvas.current
    if (!node || !sources) return
    const gl = node.getContext('webgl', { antialias: false, depth: false, stencil: false })
    const program = gl && createProgram(gl, fragment)
    if (!gl || !program) {
      queueMicrotask(() => setSupported(false))
      return
    }
    let live = true
    const state = shown.current
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'p')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)
    const locations = new Map<string, WebGLUniformLocation | null>()
    const locate = (name: string) => {
      if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name))
      return locations.get(name) ?? null
    }
    gl.uniform1i(locate('u_from'), 0)
    gl.uniform1i(locate('u_to'), 1)

    const urls = sources.split('\n')
    const textures: WebGLTexture[] = []
    Promise.all(
      urls.map((url) => {
        const image = new Image()
        image.crossOrigin = 'anonymous'
        image.src = url
        return image.decode().then(() => image)
      }),
    )
      .then((images) => {
        if (!live) return
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
        for (const image of images) {
          const texture = gl.createTexture()
          if (!texture) throw new Error('no texture')
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
          textures.push(texture)
        }
        scene.current = { gl, textures, aspects: images.map((image) => image.naturalWidth / Math.max(1, image.naturalHeight)), locate }
        draw()
        setReady(true)
      })
      // A picture that will not load, or one from another site without CORS, leaves the plain images in charge.
      .catch(() => live && setSupported(false))

    // Redraw at the new size, without animating, whenever the frame changes size.
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(() => draw())
    observer?.observe(node)
    const lost = (event: Event) => {
      event.preventDefault()
      scene.current = null
      setSupported(false)
    }
    node.addEventListener('webglcontextlost', lost)

    return () => {
      live = false
      cancelAnimationFrame(state.frame)
      observer?.disconnect()
      node.removeEventListener('webglcontextlost', lost)
      scene.current = null
      setReady(false)
      for (const texture of textures) gl.deleteTexture(texture)
      gl.deleteProgram(program)
      // Only a canvas that really left the page: React re-runs effects on the same one in development.
      queueMicrotask(() => {
        if (!node.isConnected && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [sources, draw])

  const go = useCallback(
    (target: number, direction: number) => {
      if (count < 2) return
      const next = ((target % count) + count) % count
      const at = shown.current
      if (next === at.to) return
      setIndex(next)
      onChange?.(next)
      cancelAnimationFrame(at.frame)
      // A change in the middle of a melt starts from the picture it was heading to.
      at.from = at.to
      at.to = next
      at.direction = direction
      if (!motionSafe || !scene.current) {
        at.progress = 1
        draw()
        return
      }
      at.progress = 0
      at.start = performance.now()
      // The loop runs only while a picture is melting; at rest nothing is drawn.
      const step = (now: number) => {
        const t = Math.min(1, (now - at.start) / 1000 / Math.max(0.1, settings.current.duration))
        at.progress = ease(t)
        draw()
        if (t < 1) at.frame = requestAnimationFrame(step)
      }
      at.frame = requestAnimationFrame(step)
    },
    [count, motionSafe, draw, onChange],
  )

  const atStart = !loop && index === 0
  const atEnd = !loop && index === count - 1
  const previous = () => !atStart && go(index - 1, -1)
  const next = () => !atEnd && go(index + 1, 1)
  const current = items[index]

  if (!current) return null

  return (
    <section
      {...props}
      aria-roledescription="carousel"
      aria-label={label}
      data-ready={ready && supported ? '' : undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented) return
        if (event.key === 'ArrowLeft') previous()
        else if (event.key === 'ArrowRight') next()
        else return
        event.preventDefault()
      }}
      className={cn('@container relative isolate aspect-video w-full overflow-hidden bg-black text-white', className)}
    >
      {/* The current picture as a plain image: what screen readers hear, and what shows without WebGL. */}
      <img src={current.src} alt={current.alt} className="absolute inset-0 size-full object-cover" />
      {supported && <canvas ref={canvas} aria-hidden="true" className={cn('pointer-events-none absolute inset-0 size-full', !ready && 'opacity-0')} />}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-b from-transparent to-black/60" />

      <p aria-live="polite" aria-atomic="true" className="sr-only">
        {`Image ${index + 1} of ${count}: ${current.alt}`}
      </p>

      {count > 1 && (
        <>
          <Arrow name="Previous image" disabled={atStart} onClick={previous} className="left-3 @lg:left-8" path="M15 18l-6-6 6-6" />
          <Arrow name="Next image" disabled={atEnd} onClick={next} className="right-3 @lg:right-8" path="M9 18l6-6-6-6" />
        </>
      )}

      {thumbnails && count > 1 && (
        <ul className="absolute inset-x-0 bottom-6 z-10 mx-auto hidden w-max max-w-[calc(100%-2rem)] gap-2 overflow-x-auto p-1 @lg:flex">
          {items.map((item, i) => (
            <li key={`${item.src}-${i}`} className="shrink-0">
              <button
                type="button"
                aria-label={`Show image ${i + 1}: ${item.alt}`}
                aria-current={i === index}
                onClick={() => go(i, i > index ? 1 : -1)}
                className="block cursor-pointer overflow-hidden rounded-md opacity-55 ring-2 ring-transparent transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white aria-[current=true]:opacity-100 aria-[current=true]:ring-white"
              >
                <img src={item.thumb ?? item.src} alt="" loading="lazy" className="block h-11 w-18 object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
