'use client'

import { cn } from '@/lib/utils'

export type RetroFloorVariant = 'sun' | 'skyline'

export type RetroFloorProps = React.ComponentProps<'div'> & {
  lineColor?: string
  skyTop?: string
  skyBottom?: string
  variant?: RetroFloorVariant
  accentColor?: string
  speed?: number
  rows?: number
  cols?: number
}

export function RetroFloor({
  lineColor = '#ff00aa', skyTop = '#0d0221', skyBottom = '#1a0038',
  variant = 'sun', accentColor = '#ff006e', speed = 1, rows = 10, cols = 12,
  className, style, children, ...props
}: RetroFloorProps) {
  const gridDur = speed > 0 ? `${2.5 / speed}s` : '0s'

  return (
    <div {...props} style={style}
      className={cn('relative isolate overflow-hidden', className)}
    >
      <style href="wefik-retro-floor" precedence="default">{`
@keyframes wefik-rf-scroll {
  from { background-position-y: 0%; }
  to   { background-position-y: 100%; }
}
@keyframes wefik-rf-pulse {
  0%,100% { opacity: 1; }
  50%     { opacity: 0.6; }
}
@media (prefers-reduced-motion: reduce) {
  .wefik-rf-grid { animation: none !important; }
  .wefik-rf-pulse { animation: none !important; }
}
`}</style>

      {/* Sky */}
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: `linear-gradient(to bottom, ${skyTop} 0%, ${skyBottom} 60%, #000 100%)` }} />

      {/* Sun */}
      {variant === 'sun' && (
        <span aria-hidden="true" className="wefik-rf-pulse pointer-events-none absolute -z-10"
          style={{
            left: '50%', top: '28%',
            width: 140, height: 140,
            marginLeft: -70, marginTop: -70,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${accentColor} 0%, ${accentColor}88 55%, transparent 75%)`,
            boxShadow: `0 0 60px 30px ${accentColor}44`,
            animation: `wefik-rf-pulse ${speed > 0 ? `${3 / speed}s` : '0s'} ease-in-out infinite`,
          }}
        />
      )}

      {variant === 'skyline' && (
        <svg aria-hidden="true" className="pointer-events-none absolute -z-10"
          viewBox="0 0 400 100" preserveAspectRatio="xMidYMax meet"
          style={{ width: '100%', height: '40%', top: '25%' }}
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M0 100 L0 70 L20 70 L20 50 L30 50 L30 40 L40 40 L40 55 L55 55 L55 30 L65 30 L65 55 L70 55 L70 45 L80 45 L80 60 L90 60 L90 35 L100 35 L100 60 L115 60 L115 70 L130 70 L130 45 L140 45 L140 55 L150 55 L150 65 L160 65 L160 50 L170 50 L170 65 L180 65 L180 40 L190 40 L190 50 L200 50 L200 60 L215 60 L215 42 L225 42 L225 60 L240 60 L240 68 L250 68 L250 55 L260 55 L260 68 L275 68 L275 50 L285 50 L285 68 L300 68 L300 55 L310 55 L310 65 L320 65 L320 72 L330 72 L330 60 L345 60 L345 72 L360 72 L360 55 L370 55 L370 72 L380 72 L380 65 L400 65 L400 100 Z"
            fill={accentColor} opacity="0.4" />
        </svg>
      )}

      {/* Perspective grid: horizontal lines via repeating-linear-gradient on a scrolling strip */}
      <span aria-hidden="true"
        className="wefik-rf-grid pointer-events-none absolute bottom-0 -z-10"
        style={{
          left: '-10%', right: '-10%', height: '55%',
          backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent calc(100%/${rows} - 1px), ${lineColor}66 calc(100%/${rows} - 1px), ${lineColor}66 calc(100%/${rows}))`,
          backgroundSize: `100% 100%`,
          transform: 'perspective(300px) rotateX(30deg)',
          transformOrigin: 'top center',
          animation: `wefik-rf-scroll ${gridDur} linear infinite`,
        }}
      />
      {/* Vertical lines via SVG, converging to exact centre */}
      <svg aria-hidden="true"
        className="pointer-events-none absolute bottom-0 -z-10"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        style={{ left: '-10%', right: '-10%', width: '120%', height: '55%', transform: 'perspective(300px) rotateX(30deg)', transformOrigin: 'top center' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {Array.from({ length: cols + 1 }, (_, i) => {
          const xBottom = (i / cols) * 100
          // All vertical lines converge to 50% at the top
          return (
            <line key={i}
              x1="50%" y1="0%"
              x2={`${xBottom}%`} y2="100%"
              stroke={lineColor} strokeWidth="0.4" opacity="0.5" />
          )
        })}
      </svg>

      <div className="relative z-10">{children}</div>
    </div>
  )
}
