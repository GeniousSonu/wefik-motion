'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A slow wash of blues and light seen through a sheet of reeded glass. Each reed is a small lens: it takes in a
// wider strip of the light behind it than its own width, splits its colours a little at the edges, and is
// shaded like a rod lit from one side.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_ratio;
uniform float u_width;
uniform float u_refraction;
uniform vec2 u_pointer;
uniform float u_follow;
uniform vec3 u_color;
uniform vec3 u_light;
uniform vec3 u_shadow;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = p * 2.03 + vec2(1.7, 9.2);
    amp *= 0.5;
  }
  return sum;
}

// How bright the light behind the glass is at q: measured in heights of the frame from its middle, y upwards.
float light(vec2 q) {
  float t = u_time * 0.08;
  // Stretched upright, so the light runs along the reeds rather than across them.
  vec2 s = vec2(q.x, q.y * 0.45);
  vec2 warp = vec2(fbm(s * 1.2 + vec2(t, -t * 0.6)), fbm(s * 1.2 + vec2(5.2 - t * 0.7, 1.3 + t)));
  // Noise sits near the middle of its range, so it is pulled apart into clear light and dark.
  float v = (fbm(vec2(s.x * 1.8, s.y) + warp * 1.3 + vec2(0.0, t * 0.5)) - 0.5) * 2.1 + 0.5;
  // Tall bands of light that lean and drift.
  v += 0.14 * sin(q.x * 3.1 + q.y * 0.6 + t * 2.0 + warp.y * 3.0);
  // Light rising from the foot.
  v += 0.26 * smoothstep(0.05, -0.6, q.y) * fbm(vec2(q.x * 2.4, q.y * 0.8) + vec2(t, -t));
  // A glow that follows the pointer.
  vec2 d = q - u_pointer;
  v += u_follow * 0.42 * exp(-dot(d, d) / 0.07);
  return v;
}

vec3 tint(float v) {
  vec3 c = mix(u_shadow, u_color, smoothstep(0.22, 0.52, v));
  c = mix(c, u_light, smoothstep(0.66, 0.98, v) * 0.85);
  return mix(c, vec3(1.0), smoothstep(0.95, 1.15, v) * 0.6);
}

void main() {
  float w = max(u_width * u_ratio, 2.0);
  float c = fract(gl_FragCoord.x / w) * 2.0 - 1.0; // -1 at a reed's left edge, 1 at its right
  // A rounded reed bends light most at its edges.
  float shift = (c * 1.5 + c * c * c * 0.8) * w * u_refraction;
  vec2 at = vec2(gl_FragCoord.x + shift, gl_FragCoord.y) - 0.5 * u_resolution;
  float spread = shift * 0.05;
  vec3 col = vec3(
    tint(light(vec2(at.x - spread, at.y) / u_resolution.y)).r,
    tint(light(at / u_resolution.y)).g,
    tint(light(vec2(at.x + spread, at.y) / u_resolution.y)).b
  );

  // A darker groove where two reeds meet, deepest on their shaded side.
  float groove = smoothstep(0.72, 1.0, abs(c));
  col *= 1.0 - 0.38 * groove * (c < 0.0 ? 1.0 : 0.55);
  // A soft highlight down each reed, stronger where the light behind is bright.
  float lum = dot(col, vec3(0.3, 0.5, 0.2));
  col += u_light * exp(-pow((c - 0.5) / 0.11, 2.0)) * (0.08 + 0.5 * lum);
  // A thin rim on the lit edge.
  col += exp(-pow((c + 0.9) / 0.05, 2.0)) * 0.05;

  col += (hash(gl_FragCoord.xy + fract(u_time) * 31.0) - 0.5) * 0.02;
  gl_FragColor = vec4(col, 1.0);
}`

export type FlutedGlassProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Main colour of the light behind the glass, as a hex value. */
  color?: string
  /** Colour of the brightest light and the highlights down each reed. */
  highlightColor?: string
  /** Colour of the darkest parts. */
  shadowColor?: string
  /** Width of each reed, in CSS pixels. */
  fluteWidth?: number
  /** How strongly the reeds bend the light behind them, from 0 (flat glass) to 1. */
  refraction?: number
  /** How fast the light drifts. 0 holds it still. */
  speed?: number
  /** A glow behind the glass follows the pointer. */
  interactive?: boolean
}

export function FlutedGlass({
  color = '#1546ef',
  highlightColor = '#c4ecff',
  shadowColor = '#061456',
  fluteWidth = 36,
  refraction = 0.6,
  speed = 1,
  interactive = true,
  className,
  style,
  children,
  ...props
}: FlutedGlassProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // Where the pointer is, in heights of the frame from its middle (y upwards), and how much the glow shows.
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0, follow: 0, target: 0 })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const target = pointer.current
    const rest = () => {
      target.target = 0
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
      target.target = 1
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
      // Its own clock, so changing the speed never makes the picture jump.
      const at = pointer.current
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - clock.current.last))
        clock.current.time += dt * speed
        clock.current.last = now
        const ease = 1 - Math.exp(-dt * 3)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
        at.follow += (at.target - at.follow) * (1 - Math.exp(-dt * 2))
      }
      return {
        u_time: clock.current.time,
        u_ratio: Math.min(window.devicePixelRatio || 1, 1.5),
        u_width: fluteWidth,
        u_refraction: Math.min(1, Math.max(0, refraction)),
        u_pointer: [at.x, at.y],
        u_follow: at.follow,
        u_color: hexToRgb(color),
        u_light: hexToRgb(highlightColor),
        u_shadow: hexToRgb(shadowColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor: color, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: still reeds over a still wash in the same colours.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage: [
              `repeating-linear-gradient(90deg, rgb(0 0 0 / 0.22) 0, transparent ${fluteWidth * 0.18}px, rgb(255 255 255 / 0.16) ${fluteWidth * 0.75}px, rgb(0 0 0 / 0.18) ${fluteWidth}px)`,
              `radial-gradient(60% 80% at 20% 90%, ${highlightColor}, transparent)`,
              `linear-gradient(90deg, ${color}, ${shadowColor} 45%, ${color} 70%, ${highlightColor})`,
            ].join(', '),
          }}
        />
      )}
      {children}
    </div>
  )
}
