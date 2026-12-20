'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { hexToRgb } from '@/lib/wefik/shader'
import { cn } from '@/lib/utils'

// A card that waits for an image. While it waits, soft bands of light wash across it one after another, with film
// grain in the light and a honeycomb of dots that swell where the light is strongest, each split a little into red
// and blue. When the image arrives a bright front sweeps across from one corner. It runs ahead through the light
// parts of the picture and lags in the dark ones, so it follows the picture's shapes, and it leaves the image behind it.
const fragment = `precision highp float;
uniform vec2 u_resolution;
uniform float u_time;
uniform float u_reveal;
uniform float u_imageAspect;
uniform sampler2D u_image;
uniform vec3 u_base;
uniform vec3 u_veil;
uniform vec3 u_dot;
uniform float u_grain;
uniform float u_spacing;
uniform float u_split;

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
    p = mat2(0.8, -0.6, 0.6, 0.8) * p * 2.03 + 1.7;
    amp *= 0.5;
  }
  return sum;
}

// How much light lies on the card at q (its middle is 0, its short side runs from -1 to 1), from 0 to 1.
float veil(vec2 q, vec2 half_, float t) {
  vec2 bend = vec2(fbm(q * 1.2 + vec2(t * 0.11, -t * 0.08)), fbm(q * 1.2 + vec2(5.2 - t * 0.07, 1.3 + t * 0.1))) - 0.5;
  vec2 w = q + bend * 0.6;
  float light = 0.0;
  // Three bands, each crossing the card at its own angle and starting when the one before is halfway over.
  for (int i = 0; i < 3; i++) {
    float n = float(i);
    float angle = 2.35 + n * 2.09;
    float local = fract((t - n * 2.4) / 7.2);
    float d = dot(w, vec2(cos(angle), sin(angle))) - mix(-1.9, 1.9, local);
    light += exp(-d * d * 14.0) * smoothstep(0.0, 0.18, local) * smoothstep(1.0, 0.72, local);
  }
  // The edges hold on to some of the light as it passes.
  float edge = min(half_.x - abs(w.x), half_.y - abs(w.y));
  light += exp(-max(edge, 0.0) * 9.0) * 0.3 * (0.2 + light);
  return clamp(light * 0.8, 0.0, 1.0);
}

// The way from p to the middle of the nearest dot of a honeycomb whose dots are s apart.
vec2 cell(vec2 p, float s) {
  vec2 r = vec2(s, s * 1.7320508);
  vec2 a = mod(p, r) - r * 0.5;
  vec2 b = mod(p - r * 0.5, r) - r * 0.5;
  return dot(a, a) < dot(b, b) ? a : b;
}

// How much of a dot covers p, in red, green and blue: each colour sees the dots shifted a little, so their edges split.
vec3 dots(vec2 p, float size, float t) {
  if (size <= 0.002) return vec3(0.0);
  // Turn the honeycomb by 45 degrees and let it shimmer a little.
  p = mat2(0.7071, -0.7071, 0.7071, 0.7071) * p;
  p += (vec2(noise(p / (u_spacing * 6.0) + t * 0.3), noise(p / (u_spacing * 6.0) - t * 0.3 + 9.1)) - 0.5) * u_spacing * 0.5;
  float radius = size * u_spacing * 0.34;
  vec2 shift = vec2(u_split, 0.0);
  return vec3(
    smoothstep(radius + 0.9, radius - 0.9, length(cell(p + shift, u_spacing))),
    smoothstep(radius + 0.9, radius - 0.9, length(cell(p, u_spacing))),
    smoothstep(radius + 0.9, radius - 0.9, length(cell(p - shift, u_spacing)))
  );
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_resolution;
  float aspect = u_resolution.x / u_resolution.y;
  vec2 half_ = aspect > 1.0 ? vec2(aspect, 1.0) : vec2(1.0, 1.0 / aspect);
  vec2 q = (uv - 0.5) * 2.0 * half_;
  float t = u_time;

  float light = veil(q, half_, t);
  vec3 card = mix(u_base, u_veil, light * 0.55);
  // Grain that changes 24 times a second, strongest in the light.
  float grain = hash(floor(gl_FragCoord.xy / 1.5) + floor(t * 24.0) * 17.0) - 0.5;
  card += grain * u_grain * 0.09 * (0.3 + light);
  card = mix(card, u_dot, dots(gl_FragCoord.xy, smoothstep(0.45, 1.0, light), t) * 0.85);

  if (u_reveal <= 0.0) {
    gl_FragColor = vec4(card, 1.0);
    return;
  }

  // The image covers the card, cropped to fit.
  vec2 iuv = uv;
  if (aspect > u_imageAspect) iuv.y = (uv.y - 0.5) * u_imageAspect / aspect + 0.5;
  else iuv.x = (uv.x - 0.5) * aspect / u_imageAspect + 0.5;

  // A blurred brightness of the picture, which bends the front.
  vec3 weights = vec3(0.299, 0.587, 0.114);
  float soft = 0.0;
  for (int i = 0; i < 5; i++) {
    float a = float(i) * 1.2566;
    soft += dot(texture2D(u_image, iuv + (i == 0 ? vec2(0.0) : vec2(cos(a), sin(a)) * 0.03)).rgb, weights);
  }
  soft /= 5.0;

  // The front travels from the top left corner to the bottom right one, easing in and out.
  float r = u_reveal;
  float eased = r < 0.5 ? 4.0 * r * r * r : 1.0 - pow(-2.0 * r + 2.0, 3.0) * 0.5;
  float diagonal = (uv.x * aspect + (1.0 - uv.y)) / (aspect + 1.0);
  float d = diagonal - (soft - 0.5) * 0.24 - mix(-0.3, 1.5, eased);
  float band = exp(-d * d / 0.008);

  // Under the front the picture bends like it is seen through a lens, and lightens like a colour dodge.
  vec3 picture = texture2D(u_image, clamp(iuv - vec2(0.7071, -0.7071) * band * d * 0.25, 0.0, 1.0)).rgb;
  picture = clamp(picture / max(0.08, 1.0 - band * 0.75) + band * 0.06, 0.0, 1.0);
  picture = mix(picture, u_dot, dots(gl_FragCoord.xy, band * smoothstep(0.15, 0.85, soft), t) * 0.7);

  gl_FragColor = vec4(mix(card, picture, smoothstep(0.06, -0.1, d)), 1.0);
}
`

const themes = {
  dark: { base: '#171717', veil: '#4a4a4c', dot: '#ffffff' },
  light: { base: '#efeeec', veil: '#c9c6c1', dot: '#6f6c68' },
}

type Phase = 'loading' | 'revealing' | 'complete'

export interface VeilLoaderProps extends Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The image to reveal. While it is missing, or still loading, the card waits with its veil of light. */
  src?: string
  /** Describes the image once it is shown. */
  alt?: string
  /** What a screen reader says while the card waits. */
  label?: string
  /** A dark card with white dots, or a light one with grey dots. */
  theme?: 'dark' | 'light'
  /** Colour of the dots, as a hex value. Set by the theme when left out. */
  dotColor?: string
  /** How fast the light moves. 0 holds it still. */
  speed?: number
  /** Film grain in the light, from 0 to 1. */
  grain?: number
  /** Distance between the dots, in pixels. */
  spacing?: number
  /** How far apart red and blue sit at the edge of a dot, in pixels. 0 keeps the dots one colour. */
  split?: number
  /** How long the reveal takes, in seconds. */
  revealDuration?: number
  /** Called when the image has been fully revealed. */
  onRevealed?: () => void
}

export function VeilLoader({
  src,
  alt = '',
  label = 'Generating image',
  theme = 'dark',
  dotColor,
  speed = 1,
  grain = 0.5,
  spacing = 7,
  split = 1.5,
  revealDuration = 1.8,
  onRevealed,
  className,
  style,
  ...props
}: VeilLoaderProps) {
  const root = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(root, { pauseWhenHidden: true })
  const [image, setImage] = useState<HTMLImageElement | null>(null)
  const [phase, setPhase] = useState<Phase>('loading')
  // Its own clock, so changing the speed never makes the light jump; and when the reveal began on it.
  const clock = useRef({ last: 0, time: 0, start: -1, done: false })
  const revealed = useRef(onRevealed)
  useEffect(() => {
    revealed.current = onRevealed
  })

  // Load the image before showing any of it. A new src starts the wait again.
  useEffect(() => {
    if (!src) return
    let live = true
    const next = new Image()
    next.crossOrigin = 'anonymous'
    next.decoding = 'async'
    next.src = src
    next
      .decode()
      .then(() => {
        if (!live) return
        clock.current.start = -1
        clock.current.done = false
        setImage(next)
        setPhase('revealing')
      })
      // An image that will not load leaves the card waiting.
      .catch(() => {})
    return () => {
      live = false
      setImage(null)
      setPhase('loading')
    }
  }, [src])

  const textures = useMemo(() => (image ? { u_image: image } : undefined), [image])
  const colours = themes[theme]

  const { supported } = useShaderCanvas(canvas, {
    fragment,
    textures,
    active: motionSafe && onScreen && phase !== 'complete',
    maxPixelRatio: 2,
    uniforms: (now) => {
      const at = clock.current
      if (now > 0) {
        const dt = Math.min(0.05, Math.max(0, now - at.last))
        at.time += dt * speed
        at.last = now
      }
      let reveal = 0
      if (image) {
        if (at.start < 0) at.start = now
        reveal = Math.min(1, (now - at.start) / Math.max(0.1, revealDuration))
        if (reveal >= 1 && !at.done) {
          at.done = true
          queueMicrotask(() => setPhase('complete'))
        }
      }
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      return {
        u_time: at.time + 3,
        u_reveal: reveal,
        u_imageAspect: image ? image.naturalWidth / Math.max(1, image.naturalHeight) : 1,
        u_base: hexToRgb(colours.base),
        u_veil: hexToRgb(colours.veil),
        u_dot: hexToRgb(dotColor ?? colours.dot),
        u_grain: grain,
        u_spacing: Math.max(2, spacing) * ratio,
        u_split: Math.max(0, split) * ratio,
      }
    },
  })

  // Without motion or WebGL there is nothing to sweep: the image simply appears.
  const shown = phase === 'complete' || (image !== null && (!motionSafe || !supported))
  useEffect(() => {
    if (shown) revealed.current?.()
  }, [shown])

  return (
    <div
      {...props}
      ref={root}
      data-phase={shown ? 'complete' : phase}
      aria-busy={!shown}
      style={{ backgroundColor: colours.base, ...style }}
      className={cn('relative isolate aspect-square w-full max-w-sm overflow-hidden rounded-3xl', className)}
    >
      {supported ? (
        <canvas ref={canvas} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      ) : (
        // Without WebGL: a still wash of light from one corner.
        <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ backgroundImage: `radial-gradient(ellipse 90% 70% at 20% 10%, ${colours.veil}, transparent 70%)` }} />
      )}
      {shown && image ? (
        // The same image the shader drew, already loaded, as a plain picture with its description.
        <img src={image.src} alt={alt} className="absolute inset-0 size-full object-cover" />
      ) : (
        <span role="status" className="sr-only">
          {label}
        </span>
      )}
    </div>
  )
}
