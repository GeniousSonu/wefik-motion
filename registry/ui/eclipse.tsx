'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A dark disc in front of a bright one. The light that gets round it is a corona of fine streamers, a thin hot rim,
// and one point where the rim burns brightest; that point turns towards the pointer.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_size;
uniform float u_rays;
uniform float u_grain;
uniform vec2 u_sun;
uniform vec3 u_glow;
uniform vec3 u_rim;
uniform vec3 u_back;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}

void main() {
  // Measured from the middle in the frame's shorter side, so the disc always fits; y up.
  float unit = min(u_resolution.y, u_resolution.x * 0.8);
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / unit;
  float r = length(p);
  vec2 dir = p / max(r, 1e-4);
  float radius = 0.2 * u_size;
  float beyond = max(r - radius, 0.0);
  float t = u_time * 0.05;

  // Streamers depend only on the direction, so they run straight out; two sizes, drifting apart.
  float wide = noise(dir * 3.0 + vec2(t, -t));
  float fine = noise(dir * 17.0 + vec2(-t * 2.0, t * 1.4));
  float hair = noise(dir * 46.0 + vec2(t * 3.0, 0.0));
  float rays = mix(1.0, 0.25 + wide * 0.9 + fine * 0.7 + hair * 0.35, u_rays);

  // The brightest point on the rim, and the side of the corona it lights.
  float toward = max(dot(dir, u_sun), 0.0);
  float hot = pow(toward, 28.0);
  float side = pow(toward, 3.0);

  float corona = exp(-beyond / (0.05 + 0.11 * rays + 0.03 * side)) * (0.6 + 0.3 * side);
  float haze = exp(-beyond * 5.0) * 0.16 + exp(-r * 2.2) * 0.03;
  float rim = exp(-beyond / 0.0035) * (0.9 + 2.2 * hot);
  float bead = exp(-length(p - u_sun * radius) / (0.007 * u_size)) * 2.4;
  float flare = exp(-abs(dot(p - u_sun * radius, vec2(-u_sun.y, u_sun.x))) / 0.0025) * exp(-length(p - u_sun * radius) * 5.0) * 0.5;

  vec3 col = u_back;
  col += u_glow * (corona + haze);
  col += mix(u_glow, u_rim, 0.6) * corona * hot * 0.7;
  col += u_rim * (rim + bead + flare);
  col = 1.0 - exp(-col * 1.25);

  // The disc itself: almost black, with a trace of light on the side the sun is on.
  float disc = smoothstep(radius + 0.0015, radius - 0.0015, r);
  vec3 face = u_back * 0.6 + u_glow * 0.025 * max(dot(-dir, -u_sun), 0.0) * smoothstep(radius * 0.4, radius, r);
  col = mix(col, face, disc);

  col += (hash(gl_FragCoord.xy + fract(u_time * 7.0) * 47.0) - 0.5) * u_grain * 0.07;
  gl_FragColor = vec4(col, 1.0);
}`

export type EclipseProps = React.ComponentProps<'div'> & {
  /** Colour of the corona, as a hex value. */
  glowColor?: string
  /** Colour of the rim and its brightest point. */
  rimColor?: string
  /** Colour of the sky and the disc. */
  backgroundColor?: string
  /** Size of the disc. 1 fills about two fifths of the shorter side. */
  size?: number
  /** How streaky the corona is, from 0 (smooth) to 1. */
  rays?: number
  /** How fast the streamers drift, and the bright point turns when nothing points. 0 holds it still. */
  speed?: number
  /** Film grain over the picture, from 0 to 1. */
  grain?: number
  /** The brightest point on the rim turns to face the pointer. */
  interactive?: boolean
}

export function Eclipse({
  glowColor = '#5b7cff',
  rimColor = '#fff3e3',
  backgroundColor = '#030306',
  size = 1,
  rays = 0.8,
  speed = 1,
  grain = 0.5,
  interactive = true,
  className,
  style,
  children,
  ...props
}: EclipseProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // The bright point's angle, where it is heading, and whether the pointer is steering it.
  const sun = useRef({ angle: 0.9, target: 0.9, steered: false })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const state = sun.current
    const rest = () => {
      state.steered = false
    }
    if (!interactive || !motionSafe) return rest()
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box?.width || !box.height) return
      const x = event.clientX - box.left - box.width / 2
      const y = box.height / 2 - (event.clientY - box.top)
      if (Math.abs(x) > box.width / 2 || Math.abs(y) > box.height / 2) return rest()
      state.target = Math.atan2(y, x)
      state.steered = true
    }
    const lift = (event: PointerEvent) => event.pointerType !== 'mouse' && rest()
    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', follow, passive)
    window.addEventListener('pointerdown', follow, passive)
    window.addEventListener('pointerup', lift, passive)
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
      const state = sun.current
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - clock.current.last))
        clock.current.time += dt * speed
        clock.current.last = now
        // Left alone, the bright point creeps round the rim; steered, it turns the short way to the pointer.
        if (!state.steered) state.target += dt * speed * 0.06
        const turn = Math.atan2(Math.sin(state.target - state.angle), Math.cos(state.target - state.angle))
        state.angle += turn * (1 - Math.exp(-dt * 3))
      }
      return {
        u_time: clock.current.time + 20,
        u_size: size,
        u_rays: rays,
        u_grain: grain,
        u_sun: [Math.cos(state.angle), Math.sin(state.angle)],
        u_glow: hexToRgb(glowColor),
        u_rim: hexToRgb(rimColor),
        u_back: hexToRgb(backgroundColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: a dark disc in a soft ring of the corona colour.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ backgroundImage: `radial-gradient(circle at 50% 50%, ${backgroundColor} 0 calc(${20 * size}vmin - 1px), ${rimColor} calc(${20 * size}vmin), ${glowColor} calc(${20 * size}vmin + 4px), transparent calc(${36 * size}vmin))` }}
        />
      )}
      {children}
    </div>
  )
}
