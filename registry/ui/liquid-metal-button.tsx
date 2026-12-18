'use client'

import { useRef } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { useOnScreen } from '@/hooks/wefik/use-on-screen'
import { useShaderCanvas } from '@/hooks/wefik/use-shader-canvas'
import { cn } from '@/lib/utils'
import { hexToRgb } from '@/lib/wefik/shader'

const fragment = `
precision mediump float;
uniform float u_time;
uniform float u_distortion;
uniform vec3 u_tint;
uniform vec2 u_resolution;
void main() {
  vec2 p = gl_FragCoord.xy / u_resolution.y * 2.0;
  for (int i = 1; i < 4; i++) {
    float f = float(i);
    p += u_distortion * vec2(sin(p.y * f * 1.7 + u_time * 0.9), cos(p.x * f * 1.3 + u_time * 0.7)) / f;
  }
  float band = 0.5 + 0.5 * sin(p.x * 2.2 + p.y * 1.6);
  vec3 color = u_tint * (0.25 + 0.75 * band) + vec3(pow(band, 6.0) * 0.6);
  gl_FragColor = vec4(color, 1.0);
}
`

const sizes = { sm: 'p-2 text-xs', md: 'p-3 text-sm', lg: 'p-4 text-base' }
const shapes = { pill: 'rounded-full', rounded: 'rounded-2xl', square: 'rounded-none' }
const plates = { pill: 'rounded-full', rounded: 'rounded-xl', square: 'rounded-none' }

export type LiquidMetalButtonProps = React.ComponentProps<'button'> & {
  /** Flow speed; 0 holds a still frame. */
  speed?: number
  /** Colour of the metal, as a hex value. */
  tint?: string
  /** How much the surface warps, 0 to 1. */
  distortion?: number
  size?: keyof typeof sizes
  /** Corner style. */
  shape?: keyof typeof shapes
  /** Label colour. */
  textColor?: string
  /** How dark the plate behind the label is, 0 to 1. */
  plate?: number
  /** Size of the plate behind the label: 1 is the default, 2 is twice as roomy, 0 hugs the text. */
  plateSize?: number
}

export function LiquidMetalButton({
  speed = 1,
  tint = '#c9d1d9',
  distortion = 0.5,
  size = 'md',
  shape = 'pill',
  textColor,
  plate,
  plateSize = 1,
  className,
  style,
  children,
  type = 'button',
  ...props
}: LiquidMetalButtonProps) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const motionSafe = useMotionSafe()
  const onScreen = useOnScreen(canvas)
  const { supported } = useShaderCanvas(canvas, {
    fragment,
    uniforms: (time) => ({ u_time: time * speed, u_distortion: distortion, u_tint: hexToRgb(tint) }),
    active: motionSafe && onScreen && speed > 0,
  })

  return (
    <button
      {...props}
      type={type}
      data-size={size}
      data-shape={shape}
      // The gradient shows wherever WebGL cannot run.
      style={{ backgroundImage: `linear-gradient(120deg, #3a3f45, ${tint} 45%, #6b7280 60%, ${tint})`, color: textColor, ...style }}
      className={cn(
        'relative inline-flex items-center justify-center overflow-hidden font-medium text-white',
        shapes[shape],
        sizes[size],
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-500 dark:focus-visible:outline-neutral-400',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
    >
      <canvas ref={canvas} aria-hidden="true" className={cn('pointer-events-none absolute inset-0 size-full', !supported && 'hidden')} />
      <span
        className={cn('relative bg-black/55', plates[shape])}
        style={{ padding: `${0.25 * plateSize}rem ${plateSize}rem`, ...(plate === undefined ? {} : { backgroundColor: `rgb(0 0 0 / ${plate})` }) }}
      >
        {children}
      </span>
    </button>
  )
}
