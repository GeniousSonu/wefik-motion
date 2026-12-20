'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A curtain of aurora hangs across the frame. Its lower edge is a sharp, bright line that rolls like a slow wave; above
// it the light rises in fine vertical rays and fades into the dark, and below it there is nothing. Where the edge runs
// steeply the curtain is seen edge on and burns brightest. The pointer draws the edge towards it.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_heat;
uniform float u_amplitude;
uniform float u_frequency;
uniform float u_height;
uniform float u_rays;
uniform float u_softness;
uniform float u_layers;
uniform float u_brightness;
uniform float u_grain;
uniform vec3 u_color;
uniform vec3 u_hot;
uniform vec3 u_back;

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
  for (int i = 0; i < 4; i++) {
    sum += amp * noise(p);
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.02 + 3.1;
    amp *= 0.5;
  }
  return sum / 0.9375;
}

// Height of the curtain's lower edge at x: a few slow waves travelling at different speeds, so the shape never repeats.
float edge(float x, float t, float layer) {
  float k = u_frequency;
  float s = layer * 1.9;
  float y = 0.56 * sin(x * k * 2.8 + t * 0.55 + s)
          + 0.3 * sin(x * k * 3.4 - t * 0.42 + 1.3 + s * 1.7)
          + 0.14 * sin(x * k * 5.9 + t * 0.8 + 2.1 - s);
  y = y * u_amplitude - 0.04 + layer * 0.1;
  // The pointer draws the edge towards it.
  float dx = x - u_pointer.x;
  y += (u_pointer.y - y) * u_heat * 0.55 * exp(-dx * dx / 0.06);
  return y;
}

vec3 curtain(vec2 p, float t, float layer) {
  float c = edge(p.x, t, layer);
  float slope = (edge(p.x + 0.01, t, layer) - edge(p.x - 0.01, t, layer)) / 0.02;
  float d = p.y - c;

  // Nothing below the edge but a soft fringe; above it the light fades upwards.
  float soft = 0.004 + u_softness * 0.06;
  float under = smoothstep(-soft * 2.0, 0.0, d);
  float h = max(d, 0.0);
  // A ribbon: most of the light close above the edge, with a long faint tail into the sky.
  float rise = (exp(-h / (u_height * 0.12)) + 0.22 * exp(-h / (u_height * 0.45))) * under;
  float line = exp(-h * (40.0 - u_softness * 25.0)) * smoothstep(-soft, 0.0, d);

  // Fine vertical rays, drifting slowly sideways, and soft wisps moving up through the curtain.
  float rays = noise(vec2(p.x * 38.0 + t * 0.12 + layer * 7.0, t * 0.08)) * 0.6 + noise(vec2(p.x * 110.0 - t * 0.2, t * 0.1)) * 0.4;
  rays = mix(1.0, 0.35 + 1.1 * rays, u_rays);
  float wisps = 0.65 + 0.7 * fbm(vec2(p.x * 5.0 + t * 0.05, d * 9.0 - t * 0.35));

  // Brighter in some stretches than others, and brightest where the edge is steep.
  float along = 0.45 + 0.75 * noise(vec2(p.x * 1.4 + t * 0.12 + layer * 3.0, layer));
  along *= 1.0 + 0.9 * min(abs(slope), 2.0);

  vec3 col = u_color * rise * rays * wisps * along * 0.75;
  col += mix(u_color, u_hot, 0.6) * line * along * 0.9;
  col += u_hot * pow(line, 3.0) * along * min(abs(slope), 1.5) * 0.9;
  return col;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float t = u_time;
  vec3 col = vec3(0.0);
  for (int i = 0; i < 3; i++) {
    float layer = float(i);
    if (layer >= u_layers) break;
    // Each curtain behind the first is fainter.
    col += curtain(p, t, layer) * pow(0.45, layer);
  }
  // Fade out towards the sides of the frame.
  float side = 0.5 * u_resolution.x / u_resolution.y;
  col *= smoothstep(side + 0.05, side * 0.55, abs(p.x));
  col = u_back + (1.0 - exp(-col * u_brightness * 1.6));
  col += (hash(gl_FragCoord.xy + fract(t) * 31.0) - 0.5) * u_grain * 0.05;
  gl_FragColor = vec4(col, 1.0);
}`

export type AuroraRibbonProps = React.ComponentProps<'div'> & {
  /** Colour of the aurora, as a hex value. */
  color?: string
  /** Colour of the brightest light along the edge. */
  highlightColor?: string
  /** Colour of the night behind it. */
  backgroundColor?: string
  /** How tall the waves along the edge are. */
  amplitude?: number
  /** How many waves fit across the frame. */
  frequency?: number
  /** How far the light rises above the edge. */
  height?: number
  /** How strong the fine vertical rays are, from 0 to 1. */
  rays?: number
  /** How soft the lower edge is, from 0 (a sharp line) to 1 (a hazy glow). */
  softness?: number
  /** How many curtains hang one behind another, from 1 to 3. */
  layers?: number
  /** How bright the aurora is. */
  brightness?: number
  /** How fast it moves. 0 holds it still. */
  speed?: number
  /** Film grain over the picture, from 0 to 1. */
  grain?: number
  /** The edge bends towards the pointer. */
  interactive?: boolean
}

export function AuroraRibbon({
  color = '#2fcf9a',
  highlightColor = '#e4fff4',
  backgroundColor = '#010403',
  amplitude = 0.28,
  frequency = 1,
  height = 1,
  rays = 0.7,
  softness = 0.3,
  layers = 1,
  brightness = 1,
  speed = 1,
  grain = 0.4,
  interactive = true,
  className,
  style,
  children,
  ...props
}: AuroraRibbonProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0 })
  // The pointer, in heights of the frame from its middle with y up, where it is heading, and how strongly it is felt.
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0, heat: 0, inside: false })

  // The canvas sits behind the content, so the window is what hears the pointer.
  useEffect(() => {
    const at = pointer.current
    const rest = () => {
      at.inside = false
    }
    if (!interactive || !motionSafe) return rest()
    const follow = (event: PointerEvent) => {
      const box = root.current?.getBoundingClientRect()
      if (!box?.width || !box.height) return
      const x = event.clientX - box.left
      const y = event.clientY - box.top
      if (x < 0 || y < 0 || x > box.width || y > box.height) return rest()
      at.tx = (x - box.width / 2) / box.height
      at.ty = (box.height / 2 - y) / box.height
      if (at.heat < 0.01) {
        at.x = at.tx
        at.y = at.ty
      }
      at.inside = true
    }
    const events = new AbortController()
    const passive = { passive: true, signal: events.signal }
    window.addEventListener('pointermove', follow, passive)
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
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - clock.current.last))
        clock.current.time += dt * speed
        clock.current.last = now
        // The edge follows the pointer softly, like cloth.
        const at = pointer.current
        const ease = 1 - Math.exp(-dt * 3)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
        at.heat += ((at.inside ? 1 : 0) - at.heat) * (1 - Math.exp(-dt * 2))
      }
      return {
        u_time: clock.current.time + 10,
        u_pointer: [pointer.current.x, pointer.current.y],
        u_heat: pointer.current.heat,
        u_amplitude: amplitude,
        u_frequency: frequency,
        u_height: height,
        u_rays: rays,
        u_softness: softness,
        u_layers: Math.max(1, Math.min(3, Math.round(layers))),
        u_brightness: brightness,
        u_grain: grain,
        u_color: hexToRgb(color),
        u_hot: hexToRgb(highlightColor),
        u_back: hexToRgb(backgroundColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: a still band of glow across the middle.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{ backgroundImage: `radial-gradient(ellipse 60% 22% at 50% 48%, ${color}, transparent 75%)` }}
        />
      )}
      {children}
    </div>
  )
}
