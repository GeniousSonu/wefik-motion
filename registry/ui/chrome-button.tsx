'use client'

import { liquidMetalFragmentShader, ShaderMount } from '@paper-design/shaders'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const styleId = 'wefik-chrome-button-style'
const css = `
.wefik-chrome-shader canvas { width: 100% !important; height: 100% !important; display: block !important; position: absolute !important; top: 0 !important; left: 0 !important; border-radius: 100px !important; }
@keyframes wefik-chrome-ripple { 0% { transform: translate(-50%, -50%) scale(0); opacity: 0.6; } 100% { transform: translate(-50%, -50%) scale(4); opacity: 0; } }
`

const spring = 'all 0.8s cubic-bezier(0.34, 1.56, 0.64, 1), width 0.4s ease, height 0.4s ease'

type Ripple = { x: number; y: number; id: number }
type Mount = { setSpeed?: (speed: number) => void; destroy?: () => void }

export type ChromeButtonProps = Omit<React.ComponentProps<'button'>, 'children'> & {
  /** Button label; also the accessible name of the icon version. */
  label?: string
  /** A text label or a sparkle icon. */
  viewMode?: 'text' | 'icon'
  /** Colour of the label and icon. */
  textColor?: string
  /** How fast the metal flows at rest. Hovering and clicking speed it up. */
  speed?: number
}

function Sparkles({ color }: { color: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ color, filter: 'drop-shadow(0px 1px 2px rgba(0, 0, 0, 0.5))' }}
    >
      <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
      <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
    </svg>
  )
}

export function ChromeButton({ label = 'Get Started', viewMode = 'text', textColor = '#8a8a8a', speed = 0.6, onClick, onPointerDown, onPointerEnter, onPointerLeave, onPointerUp, onBlur, className, style, disabled, type = 'button', ...props }: ChromeButtonProps) {
  const motionSafe = useMotionSafe()
  const [hovered, setHovered] = useState(false)
  const [pressed, setPressed] = useState(false)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const shader = useRef<HTMLDivElement>(null)
  const mount = useRef<Mount | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const nextRipple = useRef(0)
  const settle = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const rest = motionSafe ? speed : 0

  const size = useMemo(() => (viewMode === 'icon' ? { width: 46, height: 46 } : { width: 142, height: 46 }), [viewMode])
  const inner = { width: size.width - 4, height: size.height - 4 }

  useEffect(() => {
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style')
      style.id = styleId
      style.textContent = css
      document.head.appendChild(style)
    }
  }, [])

  useEffect(() => {
    const host = shader.current
    if (!host) return
    try {
      mount.current = new ShaderMount(
        host,
        liquidMetalFragmentShader,
        {
          u_repetition: 4,
          u_softness: 0.5,
          u_shiftRed: 0.3,
          u_shiftBlue: 0.3,
          u_distortion: 0,
          u_contour: 0,
          u_angle: 45,
          u_scale: 8,
          u_shape: 1,
          u_offsetX: 0.1,
          u_offsetY: -0.1,
        },
        undefined,
        rest,
      ) as unknown as Mount
    } catch {
      // Without WebGL the dark plate and its rim still make a button.
    }
    return () => {
      clearTimeout(settle.current)
      mount.current?.destroy?.()
      mount.current = null
    }
    // The mount is made once; speed changes go through setSpeed below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    mount.current?.setSpeed?.(hovered ? rest + 0.4 : rest)
  }, [hovered, rest])

  const click = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (motionSafe) {
      mount.current?.setSpeed?.(rest + 1.8)
      clearTimeout(settle.current)
      settle.current = setTimeout(() => mount.current?.setSpeed?.(hovered ? rest + 0.4 : rest), 300)
      const box = button.current?.getBoundingClientRect()
      if (box) {
        const ripple = { x: event.clientX - box.left, y: event.clientY - box.top, id: nextRipple.current++ }
        setRipples((current) => [...current, ripple])
        setTimeout(() => setRipples((current) => current.filter((item) => item.id !== ripple.id)), 600)
      }
    }
    onClick?.(event)
  }

  const shadow = pressed
    ? '0px 0px 0px 1px rgba(0, 0, 0, 0.5), 0px 1px 2px 0px rgba(0, 0, 0, 0.3)'
    : hovered
      ? '0px 0px 0px 1px rgba(0, 0, 0, 0.4), 0px 12px 6px 0px rgba(0, 0, 0, 0.05), 0px 8px 5px 0px rgba(0, 0, 0, 0.1), 0px 4px 4px 0px rgba(0, 0, 0, 0.15), 0px 1px 2px 0px rgba(0, 0, 0, 0.2)'
      : '0px 0px 0px 1px rgba(0, 0, 0, 0.3), 0px 36px 14px 0px rgba(0, 0, 0, 0.02), 0px 20px 12px 0px rgba(0, 0, 0, 0.08), 0px 9px 9px 0px rgba(0, 0, 0, 0.12), 0px 2px 5px 0px rgba(0, 0, 0, 0.15)'
  const press = pressed ? 'translateY(1px) scale(0.98)' : 'translateY(0) scale(1)'
  const layer = { position: 'absolute', top: 0, left: 0, width: size.width, height: size.height, transformStyle: 'preserve-3d', transition: spring } as const

  return (
    <div data-slot="chrome-button" data-view-mode={viewMode} className={cn('relative inline-block', disabled && 'opacity-50', className)} style={{ perspective: '1000px', perspectiveOrigin: '50% 50%', ...style }}>
      <div style={{ position: 'relative', width: size.width, height: size.height, transformStyle: 'preserve-3d', transition: spring }}>
        {/* The label floats in front, the dark plate sits behind it and the flowing metal at the back. */}
        <div style={{ ...layer, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transform: 'translateZ(20px)', zIndex: 30, pointerEvents: 'none' }}>
          {viewMode === 'icon' ? (
            <Sparkles color={textColor} />
          ) : (
            <span style={{ fontSize: 14, color: textColor, fontWeight: 400, textShadow: '0px 1px 2px rgba(0, 0, 0, 0.5)', whiteSpace: 'nowrap' }}>{label}</span>
          )}
        </div>
        <div style={{ ...layer, transform: `translateZ(10px) ${press}`, zIndex: 20 }}>
          <div
            style={{
              ...inner,
              margin: 2,
              borderRadius: 100,
              background: 'linear-gradient(180deg, #202020 0%, #000000 100%)',
              boxShadow: pressed ? 'inset 0px 2px 4px rgba(0, 0, 0, 0.4), inset 0px 1px 2px rgba(0, 0, 0, 0.3)' : 'none',
              transition: `${spring}, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)`,
            }}
          />
        </div>
        <div style={{ ...layer, transform: `translateZ(0px) ${press}`, zIndex: 10 }}>
          <div style={{ ...size, borderRadius: 100, boxShadow: shadow, background: 'rgb(0 0 0 / 0)', transition: `${spring}, box-shadow 0.15s cubic-bezier(0.4, 0, 0.2, 1)` }}>
            <div ref={shader} aria-hidden="true" className="wefik-chrome-shader" style={{ borderRadius: 100, overflow: 'hidden', position: 'relative', width: size.width, maxWidth: size.width, height: size.height, transition: 'width 0.4s ease, height 0.4s ease' }} />
          </div>
        </div>
        <button
          {...props}
          ref={button}
          type={type}
          disabled={disabled}
          aria-label={label}
          onClick={click}
          onPointerEnter={(event) => (setHovered(true), onPointerEnter?.(event))}
          onPointerLeave={(event) => (setHovered(false), setPressed(false), onPointerLeave?.(event))}
          onPointerDown={(event) => (setPressed(true), onPointerDown?.(event))}
          onPointerUp={(event) => (setPressed(false), onPointerUp?.(event))}
          onBlur={(event) => (setPressed(false), onBlur?.(event))}
          style={{ ...layer, background: 'transparent', border: 'none', cursor: disabled ? 'not-allowed' : 'pointer', outline: 'none', zIndex: 40, transform: 'translateZ(25px)', overflow: 'hidden', borderRadius: 100 }}
          className="focus-visible:shadow-[0_0_0_2px_#737373]"
        >
          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              aria-hidden="true"
              style={{
                position: 'absolute',
                left: ripple.x,
                top: ripple.y,
                width: 20,
                height: 20,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 70%)',
                pointerEvents: 'none',
                animation: 'wefik-chrome-ripple 0.6s ease-out',
              }}
            />
          ))}
        </button>
      </div>
    </div>
  )
}
