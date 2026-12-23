'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { cn } from '@/lib/utils'

export interface DrawMilestone {
  /** Label shown at this point along the path. */
  label: string
  /** Smaller descriptive text. */
  body?: string
  /** 0–1, position along the path where this milestone sits. */
  position: number
}

export type DrawOnScrollProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  /**
   * SVG path `d` attribute. The component draws it progressively.
   * Default: a gentle S-curve that works across the demo height.
   */
  path?: string
  milestones?: DrawMilestone[]
  /** Stroke colour. */
  color?: string
  /** Stroke width in px. */
  strokeWidth?: number
  /** Height of the scroll container in px. */
  scrollHeight?: number
  /** Viewbox width and height. */
  viewBoxWidth?: number
  viewBoxHeight?: number
}

/**
 * An SVG path that draws itself as the user scrolls.
 * Place milestones at fractional positions along the path.
 */
export function DrawOnScroll({
  path,
  milestones = [],
  color = 'currentColor',
  strokeWidth = 2,
  scrollHeight = 1600,
  viewBoxWidth = 400,
  viewBoxHeight = 600,
  className,
  style,
  ...props
}: DrawOnScrollProps) {
  const pathRef = useRef<SVGPathElement | null>(null)
  const dotRefs = useRef<(SVGCircleElement | null)[]>([])
  const labelRefs = useRef<(HTMLDivElement | null)[]>([])

  const root = useWasp<HTMLDivElement>(
    (el) => {
      const svgPath = pathRef.current
      if (!svgPath) return

      // getTotalLength is not available in test environments (jsdom)
      if (typeof svgPath.getTotalLength !== 'function') return
      const totalLength = svgPath.getTotalLength()

      // Start fully invisible
      svgPath.style.strokeDasharray = `${totalLength}`
      svgPath.style.strokeDashoffset = `${totalLength}`

      // Position milestone dots along the path
      milestones.forEach((m, i) => {
        const dot = dotRefs.current[i]
        if (!dot) return
        const pt = svgPath.getPointAtLength(totalLength * m.position)
        dot.setAttribute('cx', String(pt.x))
        dot.setAttribute('cy', String(pt.y))
      })

      onScroll({
        trigger: el,
        start: 'top 80%',
        end: 'bottom 20%',
        scrub: 0.6,
        onUpdate({ progress }) {
          const drawn = totalLength * progress
          svgPath.style.strokeDashoffset = `${totalLength - drawn}`

          // Activate milestones
          milestones.forEach((m, i) => {
            const dot = dotRefs.current[i]
            const label = labelRefs.current[i]
            const reached = progress >= m.position

            if (dot) {
              dot.style.opacity = reached ? '1' : '0'
              dot.style.transform = reached ? 'scale(1)' : 'scale(0)'
            }
            if (label) {
              label.style.opacity = reached ? '1' : '0'
              label.style.transform = reached ? 'translateX(0)' : 'translateX(-8px)'
            }
          })
        },
      })
    },
    [milestones, scrollHeight],
  )

  // Default S-curve path scaled to viewBox
  const defaultPath = `M ${viewBoxWidth * 0.5} 20 C ${viewBoxWidth * 0.8} ${viewBoxHeight * 0.15}, ${viewBoxWidth * 0.2} ${viewBoxHeight * 0.35}, ${viewBoxWidth * 0.5} ${viewBoxHeight * 0.5} S ${viewBoxWidth * 0.8} ${viewBoxHeight * 0.65}, ${viewBoxWidth * 0.5} ${viewBoxHeight * 0.8} L ${viewBoxWidth * 0.5} ${viewBoxHeight - 20}`

  const activePath = path ?? defaultPath

  return (
    <div
      {...props}
      ref={root}
      data-slot="draw-on-scroll"
      className={cn('relative', className)}
      style={{ height: scrollHeight, ...style }}
    >
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
        <div className="relative" style={{ width: viewBoxWidth, maxWidth: '100%' }}>
          <svg
            viewBox={`0 0 ${viewBoxWidth} ${viewBoxHeight}`}
            width="100%"
            preserveAspectRatio="xMidYMid meet"
            aria-hidden="true"
          >
            {/* faint guide */}
            <path
              d={activePath}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeOpacity={0.1}
            />

            {/* drawn path */}
            <path
              ref={pathRef}
              d={activePath}
              fill="none"
              stroke={color}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ willChange: 'stroke-dashoffset' }}
            />

            {/* milestone dots */}
            {milestones.map((m, i) => {
              // Approximate position using a simple parametric trick —
              // we can't call getTotalLength here, so we place dots via progress
              // along the SVG path using a data attribute resolved in JS.
              return (
                <circle
                  key={i}
                  ref={(el) => { dotRefs.current[i] = el }}
                  data-milestone-index={i}
                  data-milestone-position={m.position}
                  r={5}
                  fill={color}
                  style={{
                    opacity: 0,
                    transform: 'scale(0)',
                    transformOrigin: 'center',
                    transformBox: 'fill-box',
                    transition: 'opacity 0.3s ease, transform 0.3s ease',
                  }}
                />
              )
            })}
          </svg>

          {/* labels — positioned absolutely over SVG */}
          {milestones.map((m, i) => (
            <div
              key={i}
              ref={(el) => { labelRefs.current[i] = el }}
              className="absolute left-0 w-40 pl-4"
              style={{
                top: `${m.position * 100}%`,
                opacity: 0,
                transform: 'translateX(-8px)',
                transition: 'opacity 0.4s ease, transform 0.4s ease',
              }}
            >
              <p className="font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {m.label}
              </p>
              {m.body && (
                <p className="mt-0.5 text-xs text-neutral-600 dark:text-neutral-400">{m.body}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
