'use client'

import { useEffect, useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A broad fall of light pours down from the top of the frame onto a dark floor. It is made of countless fine strands,
// white-hot in the middle and violet at the edges, flaring outwards at the foot like water over a weir, where it
// breaks into a low mist. From there glowing veins run out across the floor like molten rock, carried outwards with a
// two-phase flow so they keep moving without stretching. Moving the pointer through the light parts the strands round
// it; moving it over the floor heats the lava underneath and sends out soft ripples.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform vec2 u_pointer;
uniform float u_heat;
uniform float u_intensity;
uniform float u_flow;
uniform float u_scale;
uniform float u_grain;
// How far the light has poured in: 0 to 1 while it falls from the top, then on past 1 as the heat spreads.
uniform float u_pour;
uniform vec3 u_color;
uniform vec3 u_hot;
uniform vec3 u_back;

const float HORIZON = -0.27;
const float LAND = -0.31;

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
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 1.7;
    amp *= 0.5;
  }
  return sum / 0.97;
}

// Thin bright veins: the creases where the noise crosses its middle, with finer ones branching off.
float veins(vec2 p) {
  float main = pow(clamp(1.0 - abs(fbm(p) - 0.5) * 9.0, 0.0, 1.0), 2.5);
  float fine = pow(clamp(1.0 - abs(fbm(p * 2.3 + 7.3) - 0.5) * 11.0, 0.0, 1.0), 3.0);
  return main + fine * 0.6;
}

// Where a point of the screen lies on the floor, seen in perspective. y is negative towards the viewer.
vec2 ground(vec2 p) {
  float z = 0.3 / max(HORIZON - p.y, 0.004);
  return vec2(p.x * z, z - 0.3 / (HORIZON - LAND));
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_resolution) / u_resolution.y;
  float t = u_time;
  vec3 col = u_back;

  // The pour: the front of the light drops from the top like something falling, then the heat spreads from its foot.
  float fallen = clamp(u_pour, 0.0, 1.0);
  float front = mix(0.56, LAND, fallen * fallen);
  float landed = max(u_pour - 1.0, 0.0);
  float hit = step(1.0, u_pour);
  float spread = landed * 3.0 + landed * landed * landed * 6.0;
  float flare = 1.0 + 1.5 * exp(-landed * 4.0);

  // ---- The floor.
  float below = HORIZON - p.y;
  if (below > 0.0) {
    vec2 q = ground(p);
    float r = length(q * vec2(1.0, 1.6));
    vec2 dir = normalize(q + 1e-4) * smoothstep(0.0, 1.0, r);

    // Carry the pattern outwards. Two copies half a cycle apart, each faded out as it restarts, hide the jump.
    vec2 base = q * 1.6 * u_scale;
    base += (vec2(fbm(q * 0.5 + t * 0.03), fbm(q * 0.5 - t * 0.03 + 4.0)) - 0.5) * 0.8;
    float cycle = t * u_flow * 0.22;
    float a = fract(cycle);
    float b = fract(cycle + 0.5);
    float wa = 1.0 - abs(2.0 * a - 1.0);
    float glow = veins(base - dir * a * 1.4) * wa + veins(base - dir * b * 1.4 + vec2(5.2, 1.3)) * (1.0 - wa);

    // The pointer warms the lava under it and sends out slow rings.
    float onFloor = u_heat * smoothstep(HORIZON - 0.005, HORIZON - 0.04, u_pointer.y);
    float dp = length(q - ground(u_pointer));
    float warm = exp(-dp * 2.2) * onFloor;
    float ripple = pow(0.5 + 0.5 * sin(dp * 11.0 - t * 5.0), 10.0) * exp(-dp * 1.6) * onFloor;

    float near = exp(-r * 0.7);
    float haze = smoothstep(0.0, 0.03, below);
    float lit = smoothstep(spread, spread - 1.2, r) * hit;
    glow *= lit + warm * 2.5;
    float crust = fbm(base * 0.7 + 11.0);
    vec3 floorCol = u_color * (0.04 + crust * 0.1) * (0.4 + near);
    floorCol += u_color * glow * (0.6 + 2.6 * near);
    floorCol += u_hot * glow * glow * (exp(-r * 0.9) * 0.8 + warm) * 1.2;
    floorCol += mix(u_color, u_hot, 0.3) * (ripple * 0.5 + warm * 0.3);
    floorCol += mix(u_color, u_hot, 0.4) * exp(-abs(r - spread) * 4.0) * exp(-landed * 0.6) * hit * (0.4 + near);
    col = mix(col, floorCol, haze);
  }

  // ---- A thin band of light along the horizon, and faint stars above it.
  col += u_color * exp(-abs(p.y - HORIZON) * 30.0) * 0.1 * fallen;
  if (below < 0.0) {
    float s = hash(floor(gl_FragCoord.xy / 2.0));
    col += vec3(0.85, 0.8, 1.0) * step(0.9975, s) * (0.4 + 0.6 * sin(t * 1.7 + s * 90.0)) * 0.7;
  }

  // ---- The fall of light. Its width grows towards the foot, and the strands follow, so they curve outwards there.
  float drop = clamp((0.5 - p.y) / (0.5 - LAND), 0.0, 1.0);
  float w = 0.1 + 0.24 * pow(drop, 4.0);
  // The pointer parts the strands: everything near it is spread apart, as if a hand were held in the stream.
  vec2 toP = p - u_pointer;
  float part = u_heat * exp(-dot(toP, toP) / 0.006) * step(HORIZON, u_pointer.y);
  float x = p.x - toP.x * 0.75 * part;
  float xn = x / w;
  float ax = abs(xn);

  // Long fine strands falling fast; a coarse layer and a fine one.
  float s1 = noise(vec2(xn * 18.0, p.y * 0.9 + t * 2.4));
  float s2 = noise(vec2(xn * 46.0 + 3.0, p.y * 1.8 + t * 3.8));
  float s3 = noise(vec2(xn * 90.0 + 9.0, p.y * 2.6 + t * 5.0));
  float strands = pow(s1, 3.0) * 1.4 + pow(s2, 4.0) * 1.3 + pow(s3, 5.0) * 0.9;
  float body = smoothstep(1.2, 0.15, ax);
  float inner = exp(-xn * xn * 2.2);
  float core = exp(-xn * xn * 9.0);
  // Stray strands peeling off the edges, low down.
  float stray = pow(s2, 6.0) * smoothstep(1.9, 1.0, ax) * smoothstep(0.3, 0.9, drop);

  float above = smoothstep(LAND - 0.025, LAND + 0.03, p.y) * smoothstep(front - 0.015, front + 0.04, p.y);
  vec3 fall = u_hot * core * (1.0 + 0.4 * s2);
  fall += mix(u_color, u_hot, 0.3 * core) * (strands * body * 0.95 + inner * 0.35);
  fall += u_color * stray * 0.9;
  // A soft violet glow round the whole fall.
  fall += u_color * exp(-ax * 1.5) * 0.16;
  col += fall * above * u_intensity;
  col += u_color * exp(-abs(p.x) * 2.6) * 0.07 * fallen * u_intensity;

  // The bright tip of the falling light, on its way down.
  col += u_hot * exp(-length((p - vec2(0.0, front)) * vec2(0.6, 1.2)) * 22.0) * 2.0 * (1.0 - hit) * step(0.001, u_pour) * u_intensity;

  // ---- Mist where it lands: wide and flat, glowing white in the middle.
  vec2 m = (p - vec2(0.0, LAND + 0.01)) * vec2(1.0, 4.5);
  float mist = exp(-length(m) * 3.2);
  float mistNoise = 0.7 + 0.6 * fbm(vec2(p.x * 6.0 - t * 0.2, p.y * 14.0 + t * 0.6));
  col += (u_hot * exp(-length(m) * 7.0) * 1.2 + mix(u_color, u_hot, 0.5) * mist * mistNoise * 0.9) * hit * flare * u_intensity;

  // ---- Spray thrown off the foot, drifting down past it.
  for (int i = 0; i < 2; i++) {
    float k = float(i);
    vec2 g = vec2(p.x * (70.0 + k * 35.0), p.y * (70.0 + k * 35.0) + t * (10.0 + k * 7.0));
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5 - (vec2(hash(id + 3.1), hash(id + 7.7)) - 0.5) * 0.7;
    float dot1 = smoothstep(0.1, 0.0, length(f)) * step(0.85, hash(id + k * 13.0));
    float zone = smoothstep(1.7, 0.9, ax) * smoothstep(0.25, 0.0, p.y - LAND) * above * hit;
    col += mix(u_color, u_hot, 0.5) * dot1 * zone * 1.5 * u_intensity;
  }

  col = 1.0 - exp(-col * 1.3);
  col += (hash(gl_FragCoord.xy + fract(t) * 31.0) - 0.5) * u_grain * 0.05;
  gl_FragColor = vec4(col, 1.0);
}`

export type LightFallProps = React.ComponentProps<'div'> & {
  /** Colour of the light and the glowing veins, as a hex value. */
  color?: string
  /** Colour of the hottest light, in the heart of the column and where it lands. */
  hotColor?: string
  /** Colour of the sky and the cold floor. */
  backgroundColor?: string
  /** How bright the column is. */
  intensity?: number
  /** How fast the veins flow out across the floor. 0 holds them still. */
  flow?: number
  /** How big the veins are. Larger numbers make finer, busier veins. */
  scale?: number
  /** How fast everything moves. 0 holds the picture still. */
  speed?: number
  /** Film grain over the picture, from 0 to 1. */
  grain?: number
  /** The pointer parts the strands of light and warms the lava floor under it. */
  interactive?: boolean
  /** The light pours in from the top when the scene first comes into view. Off shows it already flowing. */
  pourIn?: boolean
  /** Seconds the light takes to fall from the top to the floor. */
  pourDuration?: number
}

export function LightFall({
  color = '#8a3dff',
  hotColor = '#f4ecff',
  backgroundColor = '#040208',
  intensity = 1,
  flow = 1,
  scale = 1,
  speed = 1,
  grain = 0.4,
  interactive = true,
  pourIn = true,
  pourDuration = 1.4,
  className,
  style,
  children,
  ...props
}: LightFallProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const clock = useRef({ last: 0, time: 0, pour: 0 })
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
      // Arriving from outside, start where it is rather than sliding in from the last place it left.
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
        // The pour runs on real time, so it plays even with the speed at 0.
        clock.current.pour += dt / Math.max(0.1, pourDuration)
        clock.current.last = now
        // The pointer is followed a little behind, and fades in and out rather than switching.
        const at = pointer.current
        const ease = 1 - Math.exp(-dt * 7)
        at.x += (at.tx - at.x) * ease
        at.y += (at.ty - at.y) * ease
        at.heat += ((at.inside ? 1 : 0) - at.heat) * (1 - Math.exp(-dt * 3))
      }
      return {
        u_time: clock.current.time + 20,
        u_pointer: [pointer.current.x, pointer.current.y],
        u_heat: pointer.current.heat,
        // Already landed and spread when the pour is off or motion is reduced.
        u_pour: pourIn && motionSafe ? clock.current.pour : 4,
        u_intensity: intensity,
        u_flow: flow,
        u_scale: scale,
        u_grain: grain,
        u_color: hexToRgb(color),
        u_hot: hexToRgb(hotColor),
        u_back: hexToRgb(backgroundColor),
      }
    },
  })

  return (
    <div {...props} ref={root} style={{ backgroundColor, ...style }} className={cn('relative isolate overflow-hidden', className)}>
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 size-full" />
      ) : (
        // Without WebGL: a still fall of light over a glow on the floor.
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            backgroundImage: `radial-gradient(ellipse 14% 90% at 50% 0%, ${hotColor}, ${color} 45%, transparent 80%), radial-gradient(ellipse 60% 14% at 50% 82%, ${color}, transparent 70%)`,
          }}
        />
      )}
      {children}
    </div>
  )
}
