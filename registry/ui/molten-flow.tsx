'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

export type MoltenFlowDirection = 'up' | 'down' | 'left' | 'right'

const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
  uv = p;
  gl_Position = vec4(p, 0., 1.);
}`

// Layered, domain-warped noise: each layer is bent by the one before it, which gives the slow folding of flame or smoke.
const fragment = `#version 300 es
precision highp float;
uniform vec2 resolution;
uniform float time;
uniform vec3 hot;
uniform vec3 cool;
uniform vec4 look;
uniform float intensity;
uniform int dir;
uniform vec3 pointer;
uniform float radius;
in vec2 uv;
out vec4 fragColor;

float rand(vec2 p) {
  return fract(sin(dot(p, vec2(1., 300.))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = rand(i);
  float b = rand(i + vec2(1., 0.));
  float c = rand(i + vec2(0., 1.));
  float d = rand(i + vec2(1., 1.));
  vec2 u = f * f * (3. - 2. * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1. - u.x) + (d - b) * u.x * u.y;
}

float fbm(vec2 p) {
  float value = 0.;
  float amplitude = .4;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p *= 2.;
    amplitude *= .4;
  }
  return value;
}

// The flow always runs "up" in the maths; this turns the screen to match the direction asked for.
vec2 orient(vec2 v) {
  if (dir == 1) return vec2(v.x, -v.y);
  if (dir == 2) return vec2(v.y, -v.x);
  if (dir == 3) return vec2(v.y, v.x);
  return v;
}

void main() {
  vec2 p = uv;
  p.x *= resolution.x / resolution.y;
  p = orient(p);
  vec2 away = p - orient(pointer.xy);
  float near = pointer.z * exp(-dot(away, away) / (radius * radius));
  p += away * near * .3;
  float gradient = mix(p.y * .6 + .1, p.y * 1.2 + .9, fbm(p));
  vec2 fast = vec2(p.x, p.y - time * .2) * look.x;
  float a = fbm(fast);
  float b = look.y * fbm(fast + a + time) - look.z;
  float ins = fbm(vec2(b, a));
  vec3 color = mix(cool, hot, ins + look.z);
  color += vec3(ins - gradient * look.w);
  color += hot * near * .25;
  fragColor = vec4(max(color * intensity, 0.), 1.);
}`

const directionIndex: Record<MoltenFlowDirection, number> = { up: 0, down: 1, left: 2, right: 3 }

function link(gl: WebGL2RenderingContext, vertexSource: string, fragmentSource: string) {
  const program = gl.createProgram()
  if (!program) return null
  for (const [type, source] of [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) {
      gl.deleteProgram(program)
      return null
    }
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    return null
  }
  return program
}

function rgb(hex: string): [number, number, number] {
  const raw = hex.replace(/^#/, '')
  const value = parseInt(raw.length === 3 ? raw.replace(/./g, '$&$&') : raw, 16) || 0
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

type Settings = {
  hot: string
  cool: string
  speed: number
  detail: number
  turbulence: number
  balance: number
  fade: number
  intensity: number
  direction: MoltenFlowDirection
  interactive: boolean
  hoverRadius: number
}

const fract = (x: number) => x - Math.floor(x)
const rand = (x: number, y: number) => fract(Math.sin(x + y * 300) * 43758.5453123)
function noise(x: number, y: number) {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const a = rand(ix, iy)
  const b = rand(ix + 1, iy)
  const c = rand(ix, iy + 1)
  const d = rand(ix + 1, iy + 1)
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  return a + (b - a) * ux + (c - a) * uy * (1 - ux) + (d - b) * ux * uy
}
function fbm(x: number, y: number) {
  let value = 0
  let amplitude = 0.4
  for (let i = 0; i < 5; i++) {
    value += amplitude * noise(x, y)
    x *= 2
    y *= 2
    amplitude *= 0.4
  }
  return value
}
function orient(direction: MoltenFlowDirection, x: number, y: number): [number, number] {
  if (direction === 'down') return [x, -y]
  if (direction === 'left') return [y, -x]
  if (direction === 'right') return [y, x]
  return [x, y]
}

const FLAT_WIDTH = 112

/**
 * The same maths on the CPU, drawn at a low resolution and smoothed by the browser, for machines without WebGL 2.
 * The flow is soft, so the small picture stretches without looking blocky.
 */
function runFlat(canvas: HTMLCanvasElement, settings: { current: Settings }) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return undefined
  canvas.style.display = 'block'
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pointer = { x: 0, y: 0, active: false, strength: 0 }
  let visible = true
  let stale = true
  let raf = 0
  let last = 0
  let time = motion.matches ? 4 : 0
  let aspect = 1
  let image: ImageData | null = null

  const frame = (now: number) => {
    raf = 0
    if (!visible || document.hidden) return
    const s = settings.current
    if (stale) {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (!w || !h) return
      aspect = w / h
      canvas.width = FLAT_WIDTH
      canvas.height = Math.max(8, Math.round(FLAT_WIDTH / aspect))
      image = ctx.createImageData(canvas.width, canvas.height)
      stale = false
    }
    if (!image) return
    // About thirty frames a second is plenty for something this slow.
    if (now - last < 33 && last) {
      raf = requestAnimationFrame(frame)
      return
    }
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
    last = now
    if (!motion.matches) {
      time += dt * Math.max(0, s.speed)
      pointer.strength += ((pointer.active && s.interactive ? 1 : 0) - pointer.strength) * (1 - Math.exp(-dt * 10))
    }
    const [hr, hg, hb] = rgb(s.hot)
    const [cr, cg, cb] = rgb(s.cool)
    const [px, py] = orient(s.direction, pointer.x, pointer.y)
    const radius = Math.max(0.05, s.hoverRadius)
    const { width, height, data } = image
    for (let iy = 0; iy < height; iy++) {
      for (let ix = 0; ix < width; ix++) {
        const [ox, oy] = orient(s.direction, ((ix + 0.5) / width * 2 - 1) * aspect, 1 - ((iy + 0.5) / height) * 2)
        let x = ox
        let y = oy
        const ax = x - px
        const ay = y - py
        const near = pointer.strength * Math.exp(-(ax * ax + ay * ay) / (radius * radius))
        x += ax * near * 0.3
        y += ay * near * 0.3
        const base = fbm(x, y)
        const gradient = (y * 0.6 + 0.1) * (1 - base) + (y * 1.2 + 0.9) * base
        const fx = x * s.detail
        const fy = (y - time * 0.2) * s.detail
        const a = fbm(fx, fy)
        const b = s.turbulence * fbm(fx + a + time, fy + a + time) - s.balance
        const ins = fbm(b, a)
        const mixer = ins + s.balance
        const lift = ins - gradient * s.fade
        const at = (ix + iy * width) * 4
        data[at] = Math.max(0, Math.min(255, ((cr + (hr - cr) * mixer + lift + hr * near * 0.25) * s.intensity) * 255))
        data[at + 1] = Math.max(0, Math.min(255, ((cg + (hg - cg) * mixer + lift + hg * near * 0.25) * s.intensity) * 255))
        data[at + 2] = Math.max(0, Math.min(255, ((cb + (hb - cb) * mixer + lift + hb * near * 0.25) * s.intensity) * 255))
        data[at + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
    if (!motion.matches && (s.speed > 0 || pointer.strength > 0.001)) raf = requestAnimationFrame(frame)
  }

  const start = () => {
    if (raf || !visible || document.hidden) return
    raf = requestAnimationFrame(frame)
  }
  const leave = () => {
    pointer.active = false
  }
  const point = (event: PointerEvent) => {
    if (!visible || motion.matches) return
    const box = canvas.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width
    const y = (event.clientY - box.top) / box.height
    if (x < 0 || x > 1 || y < 0 || y > 1) return leave()
    pointer.x = (x * 2 - 1) * (box.width / box.height)
    pointer.y = 1 - y * 2
    pointer.active = true
    start()
  }
  const resize = new ResizeObserver(() => {
    stale = true
    start()
  })
  resize.observe(canvas)
  const view = new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting)
    if (!visible) leave()
    start()
  })
  view.observe(canvas)
  const events = new AbortController()
  const passive = { passive: true, signal: events.signal }
  window.addEventListener('pointermove', point, passive)
  window.addEventListener('pointerdown', point, passive)
  window.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && leave(), passive)
  window.addEventListener('pointercancel', leave, passive)
  window.addEventListener('blur', leave, passive)
  document.addEventListener('visibilitychange', start, passive)
  start()
  return () => {
    events.abort()
    resize.disconnect()
    view.disconnect()
    cancelAnimationFrame(raf)
    canvas.style.display = 'none'
  }
}

export type MoltenFlowProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Colour of the bright parts, as a hex value. */
  hot?: string
  /** Colour of the dark parts, as a hex value. */
  cool?: string
  /** How fast the flow moves. 0 freezes it. */
  speed?: number
  /** How fine the folds are. Higher is smaller and busier. */
  detail?: number
  /** How strongly the flow bends back on itself. */
  turbulence?: number
  /** Shifts the mix between the two colours. */
  balance?: number
  /** How much the far end dies away, from 0 (an even field) to 2. */
  fade?: number
  /** Brightness of everything. */
  intensity?: number
  /** The way the flow runs across the screen. */
  direction?: MoltenFlowDirection
  /** The flow bends away from the pointer and warms where it passes. */
  interactive?: boolean
  /** How far from the pointer the flow reacts, in screen heights. */
  hoverRadius?: number
}

export function MoltenFlow({
  hot = '#e6804d',
  cool = '#800000',
  speed = 1,
  detail = 7,
  turbulence = 0.9,
  balance = 0.5,
  fade = 1,
  intensity = 1,
  direction = 'up',
  interactive = true,
  hoverRadius = 0.3,
  className,
  style,
  children,
  ...props
}: MoltenFlowProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const flatRef = useRef<HTMLCanvasElement>(null)
  const wake = useRef<VoidFunction>(() => undefined)
  const [generation, setGeneration] = useState(0)
  // The loop reads the latest settings from here, so changing one never restarts it.
  const settings = useRef<Settings>({ hot, cool, speed, detail, turbulence, balance, fade, intensity, direction, interactive, hoverRadius })

  useEffect(() => {
    settings.current = { hot, cool, speed, detail, turbulence, balance, fade, intensity, direction, interactive, hoverRadius }
    wake.current()
  }, [hot, cool, speed, detail, turbulence, balance, fade, intensity, direction, interactive, hoverRadius])

  useEffect(() => {
    const canvas = canvasRef.current
    const flat = flatRef.current
    const gl = canvas?.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false })
    if (!canvas || !gl) return flat ? runFlat(flat, settings) : undefined
    const program = link(gl, vertex, fragment)
    if (!program) return flat ? runFlat(flat, settings) : undefined
    gl.useProgram(program)
    const at = (name: string) => gl.getUniformLocation(program, name)
    const u = { resolution: at('resolution'), time: at('time'), hot: at('hot'), cool: at('cool'), look: at('look'), intensity: at('intensity'), dir: at('dir'), pointer: at('pointer'), radius: at('radius') }

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, active: false, strength: 0 }
    let visible = true
    let lost = false
    let stale = true
    let raf = 0
    let last = 0
    let time = motion.matches ? 4 : 0

    const frame = (now: number) => {
      raf = 0
      if (!visible || document.hidden || lost) return
      if (stale) {
        const w = canvas.clientWidth
        const h = canvas.clientHeight
        if (!w || !h) return
        // The picture is soft, so fewer pixels than the screen has look the same and cost less.
        const ratio = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1300000 / (w * h)))
        canvas.width = Math.max(1, Math.round(w * ratio))
        canvas.height = Math.max(1, Math.round(h * ratio))
        gl.viewport(0, 0, canvas.width, canvas.height)
        stale = false
      }
      const s = settings.current
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      if (!motion.matches) {
        time += dt * Math.max(0, s.speed)
        const follow = 1 - Math.exp(-dt * 14)
        pointer.x += (pointer.tx - pointer.x) * follow
        pointer.y += (pointer.ty - pointer.y) * follow
        const target = pointer.active && s.interactive ? 1 : 0
        pointer.strength += (target - pointer.strength) * (1 - Math.exp(-dt * (target ? 12 : 6)))
      }
      gl.uniform2f(u.resolution, canvas.width, canvas.height)
      gl.uniform1f(u.time, time)
      gl.uniform3fv(u.hot, rgb(s.hot))
      gl.uniform3fv(u.cool, rgb(s.cool))
      gl.uniform4f(u.look, Math.max(0.5, s.detail), s.turbulence, s.balance, s.fade)
      gl.uniform1f(u.intensity, Math.max(0, s.intensity))
      gl.uniform1i(u.dir, directionIndex[s.direction] ?? 0)
      gl.uniform3f(u.pointer, pointer.x, pointer.y, pointer.strength)
      gl.uniform1f(u.radius, Math.max(0.05, s.hoverRadius))
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      // With reduced motion one still frame is enough, and it is redrawn only when something changes.
      if (!motion.matches && (s.speed > 0 || pointer.strength > 0.001)) raf = requestAnimationFrame(frame)
    }

    const start = () => {
      if (raf || !visible || document.hidden || lost) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    }
    wake.current = start

    const leave = () => {
      pointer.active = false
    }
    const point = (event: PointerEvent) => {
      if (!visible || motion.matches) return
      const box = canvas.getBoundingClientRect()
      const x = (event.clientX - box.left) / box.width
      const y = (event.clientY - box.top) / box.height
      if (x < 0 || x > 1 || y < 0 || y > 1) return leave()
      const px = (x * 2 - 1) * (box.width / box.height)
      const py = 1 - y * 2
      if (!pointer.active) {
        pointer.x = px
        pointer.y = py
      }
      pointer.tx = px
      pointer.ty = py
      pointer.active = true
      start()
    }
    const onLost = (event: Event) => {
      event.preventDefault()
      lost = true
      cancelAnimationFrame(raf)
      raf = 0
    }
    const onRestored = () => setGeneration((value) => value + 1)
    const resize = new ResizeObserver(() => {
      stale = true
      start()
    })
    resize.observe(canvas)
    const view = new IntersectionObserver((entries) => {
      visible = entries.some((entry) => entry.isIntersecting)
      if (!visible) leave()
      start()
    })
    view.observe(canvas)

    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', point, passive)
    window.addEventListener('pointerdown', point, passive)
    window.addEventListener('pointerup', (event) => event.pointerType !== 'mouse' && leave(), passive)
    window.addEventListener('pointercancel', leave, passive)
    window.addEventListener('blur', leave, passive)
    document.addEventListener('visibilitychange', start, passive)
    motion.addEventListener('change', start, passive)
    canvas.addEventListener('webglcontextlost', onLost, { signal: events.signal })
    canvas.addEventListener('webglcontextrestored', onRestored, passive)
    start()

    return () => {
      wake.current = () => undefined
      events.abort()
      resize.disconnect()
      view.disconnect()
      cancelAnimationFrame(raf)
      if (!lost) gl.deleteProgram(program)
      // Only a canvas that really left the page: React re-runs effects on the same one in development.
      queueMicrotask(() => {
        if (!canvas.isConnected && !gl.isContextLost()) gl.getExtension('WEBGL_lose_context')?.loseContext()
      })
    }
  }, [generation])

  return (
    <div {...props} style={{ background: cool, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      <canvas ref={flatRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 hidden h-full w-full" />
      <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 block h-full w-full" />
      {children}
    </div>
  )
}
