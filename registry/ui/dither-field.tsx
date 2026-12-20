'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A slow, soft light, printed in two colours. Every cell of the grid is either ink or light: an 8 by 8 ordered
// dither decides which, so mid-tones become fine regular patterns instead of noise.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_cell;
uniform float u_scale;
uniform float u_contrast;
uniform float u_lamp;
uniform vec2 u_pointer;
uniform vec3 u_ink;
uniform vec3 u_light;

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

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    amp *= 0.5;
  }
  return sum;
}

// The classic 2 by 2 threshold pattern (0 2 / 3 1), nested three times for 8 by 8.
float bayer2(vec2 a) {
  a = mod(floor(a), 2.0);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer8(vec2 a) {
  return bayer2(a) + bayer2(a * 0.5) * 0.25 + bayer2(a * 0.25) * 0.0625;
}

void main() {
  // Everything is worked out once per cell, at its centre, so the cells stay crisp squares.
  vec2 cell = floor(gl_FragCoord.xy / u_cell);
  vec2 centre = (cell + 0.5) * u_cell;
  vec2 p = (centre - 0.5 * u_resolution) / u_resolution.y;
  float t = u_time * 0.06;

  // Clouds of light, folded once through themselves so they billow rather than blur.
  vec2 q = p * 1.15 * u_scale;
  vec2 warp = vec2(fbm(q + vec2(0.0, t)), fbm(q + vec2(5.2, -t)));
  float clouds = smoothstep(0.28, 0.78, fbm(q + 1.8 * warp + vec2(1.7, 9.2) + t * 0.4));

  // A broad light sweeping slowly across the top, so the frame has a lit side and falls to dark below.
  vec2 sun = vec2(0.6 * sin(t * 1.3), 0.38 + 0.1 * cos(t * 0.9));
  float sweep = exp(-dot((p - sun) * vec2(0.8, 1.3), (p - sun) * vec2(0.8, 1.3)) * 2.2);

  float shade = sweep * (0.35 + 0.85 * clouds);
  shade += u_lamp * exp(-dot(p - u_pointer, p - u_pointer) * 18.0) * 0.6;
  shade = clamp((shade - 0.5) * u_contrast + 0.5, 0.0, 1.0);

  float on = step(bayer8(cell) + 0.5 / 64.0, shade);
  gl_FragColor = vec4(mix(u_ink, u_light, on), 1.0);
}`

export type DitherFieldProps = React.ComponentProps<'div'> & {
  /** The dark colour, as a hex value. */
  inkColor?: string
  /** The light colour. */
  lightColor?: string
  /** Size of one dither cell in CSS pixels. */
  pixelSize?: number
  /** How big the clouds are. Larger numbers make smaller, busier clouds. */
  scale?: number
  /** How hard the light and dark are pushed apart. 1 is soft; 2 leaves few mid-tones. */
  contrast?: number
  /** How fast the light drifts. 0 holds it still. */
  speed?: number
  /** The pointer carries a soft lamp. */
  interactive?: boolean
}

export function DitherField({
  inkColor = '#0b0c0e',
  lightColor = '#d9d4c7',
  pixelSize = 3,
  scale = 1,
  contrast = 1.3,
  speed = 1,
  interactive = true,
  className,
  style,
  children,
  ...props
}: DitherFieldProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // The pointer, in heights of the frame from its middle with y up, where the lamp has got to, and how lit it is.
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0, lamp: 0, on: false })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const target = pointer.current
    const rest = () => {
      target.on = false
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
      target.on = true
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
    // The cells are drawn whole whatever the screen, so extra device pixels would add nothing.
    maxPixelRatio: 2,
    uniforms: (now) => {
      const at = pointer.current
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - clock.current.last))
        clock.current.time += dt * speed
        clock.current.last = now
        const ease = 1 - Math.exp(-dt * 7)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
        at.lamp += ((at.on ? 1 : 0) - at.lamp) * (1 - Math.exp(-dt * 3))
      }
      return {
        u_time: clock.current.time + 30,
        u_cell: Math.max(1, Math.round(pixelSize * Math.min(window.devicePixelRatio || 1, 2))),
        u_scale: scale,
        u_contrast: contrast,
        u_lamp: at.lamp,
        u_pointer: [at.x, at.y],
        u_ink: hexToRgb(inkColor),
        u_light: hexToRgb(lightColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor: inkColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full [image-rendering:pixelated]" />
      ) : (
        // Without WebGL: a still dot screen fading in from one corner.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage: `radial-gradient(${lightColor} 0.6px, transparent 1.4px)`,
            backgroundSize: `${pixelSize * 2}px ${pixelSize * 2}px`,
            maskImage: 'radial-gradient(ellipse 80% 70% at 35% 30%, #000, transparent)',
          }}
        />
      )}
      {children}
    </div>
  )
}
