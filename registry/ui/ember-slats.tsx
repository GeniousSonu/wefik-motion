'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// Slanted slats, each with a hard upper edge. A band of colour lies along every one; its two ends curl across
// the slat, break into grain and turn to a cool fringe before they reach the dark.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_grain;
uniform float u_ratio;
uniform vec2 u_pointer;
uniform vec3 u_color;
uniform vec3 u_glow;
uniform vec3 u_fringe;
uniform vec3 u_back;

float hash(vec2 p) {
  p = fract(p * vec2(443.897, 441.423));
  p += dot(p, p.yx + 19.19);
  return fract((p.x + p.y) * p.x);
}

// For slat k: how much of its spacing it fills, and where along it the colour starts and ends.
void slat(float k, out float wide, out float from, out float to) {
  wide = 0.0; from = 0.0; to = 0.0;
  if (k == -4.0) { wide = 0.1; from = 0.15; to = 0.42; }
  else if (k == -3.0) { wide = 0.3; from = 0.09; to = 0.36; }
  else if (k == -2.0) { wide = 0.68; from = -0.02; to = 0.3; }
  else if (k == -1.0) { wide = 0.95; from = -0.19; to = 0.39; }
  else if (k == 0.0) { wide = 0.97; from = -0.24; to = 0.44; }
  else if (k == 1.0) { wide = 0.97; from = -0.23; to = 0.43; }
  else if (k == 2.0) { wide = 0.92; from = -0.24; to = 0.17; }
  else if (k == 3.0) { wide = 0.44; from = -0.2; to = 0.06; }
  else if (k == 4.0) { wide = 0.22; from = -0.2; to = -0.02; }
}

void main() {
  // Measured in heights of the frame from its middle, y downwards; narrow frames shrink the pattern to fit.
  float unit = min(u_resolution.y, u_resolution.x * 0.95);
  vec2 p = vec2(gl_FragCoord.x - u_resolution.x * 0.5, u_resolution.y * 0.5 - gl_FragCoord.y) / unit;
  // The pointer, in the same two directions: along a slat and across them.
  float along = dot(u_pointer, vec2(0.6613, 0.7501));
  float over = dot(u_pointer, vec2(0.7501, -0.6613));
  p -= u_pointer * 0.045;
  float u = dot(p, vec2(0.6613, 0.7501));
  float v = dot(p, vec2(0.7501, -0.6613));

  const float gap = 0.125;
  float k = ceil((v + 0.005) / gap);
  float t = (k * gap - 0.005 - v) / gap; // 0 at the hard edge, 1 at the next slat's
  float wide, from, to;
  slat(k, wide, from, to);

  vec3 col = u_back;
  if (wide > 0.0) {
    float drift = u_time * 0.55 + k * 1.9;
    from += 0.055 * sin(drift) + 0.025 * sin(drift * 2.3 + 1.0);
    to += 0.06 * sin(drift * 0.8 + 2.0);
    float s = clamp(t / wide, 0.0, 1.0);

    // The colour slides after the pointer, most on the slats nearest to it.
    float near = exp(-pow(v - over, 2.0) / 0.035);
    float pull = along * (0.14 - 0.012 * abs(k)) + (along - 0.5 * (from + to)) * near * 0.1;
    from += pull;
    to += pull;

    // Each end is an S across the slat, drawn out to a long point along the hard edge.
    float point = pow(max(0.0, 1.0 - s / 0.42), 2.6);
    float bend = smoothstep(0.25, 0.85, s);
    float top = from - 0.2 * point + 0.075 * bend;
    float foot = to + 0.17 * point - 0.05 * bend * bend;

    // Some ends are crisper than others, and each changes as it drifts.
    float soft = 0.062 + 0.022 * sin(drift * 1.4);
    float head = smoothstep(-soft, soft * 1.5, u - top);
    float tail = smoothstep(-soft * 1.2, soft * 1.8, foot - u);
    float a = head * tail;

    // Grain lives only in the soft parts.
    float n = hash(floor(gl_FragCoord.xy / u_ratio) + floor(u_time * 12.0) * 7.0) - 0.5;
    float g = clamp(a + n * u_grain * 1.3 * a * (1.0 - a), 0.0, 1.0);

    float across = smoothstep(wide, wide - 0.09, t) * smoothstep(0.0, 0.018, t);
    float low = clamp(smoothstep(-0.05, 0.42, u - along * 0.12) * (1.0 + 0.8 * u_pointer.x), 0.0, 1.15);
    vec3 body = mix(u_color, u_glow, low * smoothstep(0.1, 0.9, s));
    body *= 0.9 + 0.14 * smoothstep(0.0, 0.5, s) - 0.16 * smoothstep(0.75, 1.0, s);
    vec3 fill = mix(u_fringe, body, smoothstep(0.18, 0.86, g));
    col = mix(col, fill, smoothstep(0.0, 0.62, g) * across);

    // A thin trace of the hard edge carries on past the colour and dies away.
    float reach = smoothstep(0.34, 0.0, max(top - u, u - foot));
    float edge = smoothstep(0.0, 0.012, t) * smoothstep(0.075, 0.02, t);
    col += mix(u_fringe, u_color, 0.25) * edge * reach * (1.0 - a) * 0.8;
  }

  // Everything falls into the dark towards the corners.
  float fall = smoothstep(0.82, 0.34, length(p * vec2(0.82, 1.0)));
  col = mix(u_back, col, fall);
  col += (hash(gl_FragCoord.xy + 3.0) - 0.5) * 0.018;
  gl_FragColor = vec4(col, 1.0);
}`

export type EmberSlatsProps = Omit<React.ComponentProps<'div'>, 'color'> & {
  /** Main colour of the slats, as a hex value. */
  color?: string
  /** Colour they warm to towards the foot. */
  glowColor?: string
  /** Cool colour in the soft ends and along the edges. */
  fringeColor?: string
  /** Colour behind the slats. */
  backgroundColor?: string
  /** How fast the colour drifts along the slats. 0 holds it still. */
  speed?: number
  /** How grainy the soft ends are, from 0 to 1. */
  grain?: number
  /** The slats lean towards the pointer and their colour follows it. */
  interactive?: boolean
}

export function EmberSlats({
  color = '#e2132e',
  glowColor = '#d65a70',
  fringeColor = '#175074',
  backgroundColor = '#07080a',
  speed = 1,
  grain = 0.7,
  interactive = true,
  className,
  style,
  children,
  ...props
}: EmberSlatsProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // Where the pointer is, in heights of the frame from its middle, and where the picture has got to.
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const target = pointer.current
    const rest = () => {
      target.tx = 0
      target.ty = 0
    }
    if (!interactive || !motionSafe) return rest()
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box?.width || !box.height) return
      const unit = Math.min(box.height, box.width * 0.95)
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (x < 0 || y < 0 || x > box.width || y > box.height) return rest()
      target.tx = (x - box.width / 2) / unit
      target.ty = (y - box.height / 2) / unit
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
        const ease = 1 - Math.exp(-dt * 4)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
      }
      return {
        u_time: clock.current.time,
        u_grain: grain,
        u_pointer: [at.x, at.y],
        u_ratio: Math.min(window.devicePixelRatio || 1, 1.5),
        u_color: hexToRgb(color),
        u_glow: hexToRgb(glowColor),
        u_fringe: hexToRgb(fringeColor),
        u_back: hexToRgb(backgroundColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: still slats in the same colours.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ backgroundImage: `repeating-linear-gradient(48.6deg, ${color} 0 5%, transparent 9% 11%)`, maskImage: 'radial-gradient(closest-side, #000 20%, transparent)' }}
        />
      )}
      {children}
    </div>
  )
}
