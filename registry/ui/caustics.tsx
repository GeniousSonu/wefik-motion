'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// Light through a moving water surface, landing on the floor below. The surface is a sum of travelling waves.
// Each one bends the light a little; where the bends bunch the light together (where the surface's curvature
// cancels the spread) the floor lights up in thin bright lines. That bunching is 1 / det(I + depth * Hessian).
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_depth;
uniform float u_scale;
uniform float u_grain;
uniform vec2 u_pointer;
uniform float u_press;
uniform vec3 u_light;
uniform vec3 u_floor;
uniform vec3 u_back;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

// The surface's curvature at p: (d2h/dx2, d2h/dxdy, d2h/dy2).
vec3 curvature(vec2 p) {
  vec3 h = vec3(0.0);
  for (int i = 0; i < 9; i++) {
    float n = float(i);
    float angle = n * 2.39996 + 0.4;
    float k = u_scale * (20.0 + 6.5 * n - 0.32 * n * n);
    vec2 dir = vec2(cos(angle), sin(angle));
    // Deep water: longer waves travel faster.
    float phase = dot(dir, p) * k + u_time * sqrt(k) * 0.32 + n * 1.7;
    // Every wave bends the light by the same amount, whatever its length.
    float bend = -sin(phase) * (0.65 + 0.35 * fract(n * 0.618));
    h += bend * vec3(dir.x * dir.x, dir.x * dir.y, dir.y * dir.y);
  }
  return h;
}

float focus(vec2 p, float depth) {
  vec3 h = curvature(p) * depth;
  float det = (1.0 + h.x) * (1.0 + h.z) - h.y * h.y;
  // Fold lines (det near 0) blaze; the stretched parts between them fall dim.
  return 0.045 / max(det * det, 0.0004);
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;

  // The pointer is a stone in the water: it pushes the pattern out in a soft ring.
  vec2 off = p - u_pointer;
  float d = length(off);
  float ring = sin(d * 38.0 - u_time * 5.0) * exp(-d * 7.0) * (0.35 + u_press);
  vec2 q = p + normalize(off + 1e-4) * ring * 0.012;

  // A little more depth for red than for blue splits the brightest lines into colour.
  float depth = u_depth * 0.5;
  vec3 light = vec3(focus(q, depth * 1.07), focus(q, depth), focus(q, depth * 0.93));
  // A second, deeper floor far below, seen faintly through the first.
  float far = focus(q * 0.55 + 3.1, depth * 0.7);

  light = light / (light + 1.0);
  far = far / (far + 1.4);

  // The floor is lit most under the middle of the frame.
  float pool = smoothstep(1.25, 0.1, length(p * vec2(0.75, 1.0)));
  vec3 col = mix(u_back, u_floor, pool);
  col += u_floor * far * 0.7 * pool;
  col += u_light * pow(light, vec3(1.5)) * 1.3 * pool;
  col += (hash(gl_FragCoord.xy + fract(u_time) * 31.0) - 0.5) * u_grain * 0.06;
  gl_FragColor = vec4(col, 1.0);
}`

export type CausticsProps = React.ComponentProps<'div'> & {
  /** Colour of the light lines, as a hex value. */
  lightColor?: string
  /** Colour of the floor the light falls on. */
  floorColor?: string
  /** Colour at the edges, where the light fades out. */
  backgroundColor?: string
  /** How deep the floor lies. Deeper water draws sharper, busier lines. */
  depth?: number
  /** How big the pattern is. Larger numbers make smaller cells. */
  scale?: number
  /** How fast the water moves. 0 holds it still. */
  speed?: number
  /** Film grain over the picture, from 0 to 1. */
  grain?: number
  /** The pointer stirs the water, and a press sends out a bigger ring. */
  interactive?: boolean
}

export function Caustics({
  lightColor = '#c6fbff',
  floorColor = '#0a4a5c',
  backgroundColor = '#02141b',
  depth = 1,
  scale = 1,
  speed = 1,
  grain = 0.4,
  interactive = true,
  className,
  style,
  children,
  ...props
}: CausticsProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // The pointer, in heights of the frame from its middle with y up; where the picture has got to; and how hard it is pressed.
  const pointer = useRef({ x: 0, y: -2, tx: 0, ty: -2, press: 0, held: false })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const target = pointer.current
    const rest = () => {
      target.tx = 0
      target.ty = -2
      target.held = false
    }
    if (!interactive || !motionSafe) return rest()
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box?.width || !box.height) return
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (x < 0 || y < 0 || x > box.width || y > box.height) return rest()
      target.tx = (x - box.width / 2) / box.height
      target.ty = (box.height / 2 - y) / box.height
    }
    const press = (event: PointerEvent) => {
      follow(event)
      target.held = true
    }
    const release = (event: PointerEvent) => {
      target.held = false
      if (event.pointerType !== 'mouse') rest()
    }
    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', follow, passive)
    window.addEventListener('pointerdown', press, passive)
    window.addEventListener('pointerup', release, passive)
    window.addEventListener('pointercancel', rest, passive)
    window.addEventListener('blur', rest, passive)
    document.documentElement.addEventListener('pointerleave', rest, passive)
    return () => {
      events.abort()
      rest()
    }
  }, [interactive, motionSafe])

  const { supported } = useShaderCanvas(canvas, {
    fragment,
    active: motionSafe && onScreen && (speed > 0 || interactive),
    maxPixelRatio: 1.5,
    uniforms: (now) => {
      // Its own clock, so changing the speed never makes the water jump.
      const at = pointer.current
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - clock.current.last))
        clock.current.time += dt * speed
        clock.current.last = now
        const ease = 1 - Math.exp(-dt * 6)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
        at.press += ((at.held ? 1 : 0) - at.press) * (1 - Math.exp(-dt * 5))
      }
      return {
        u_time: clock.current.time + 40,
        u_depth: depth,
        u_scale: scale,
        u_grain: grain,
        u_pointer: [at.x, at.y],
        u_press: at.press,
        u_light: hexToRgb(lightColor),
        u_floor: hexToRgb(floorColor),
        u_back: hexToRgb(backgroundColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: the lit floor, with no lines.
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" style={{ backgroundImage: `radial-gradient(ellipse 70% 60% at 50% 50%, ${floorColor}, ${backgroundColor})` }} />
      )}
      {children}
    </div>
  )
}
