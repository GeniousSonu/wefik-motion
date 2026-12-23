import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-waves { to { transform: translateX(-50%); } }
.wefik-wave { animation: wefik-waves var(--time) linear infinite; }
.wefik-wave[data-back] { animation-direction: reverse; }
@media (prefers-reduced-motion: reduce) { .wefik-wave { animation: none; } }
`

export type WaveLayersProps = React.ComponentProps<'div'> & {
  /** One colour for each wave, from the back to the front. */
  colors?: string[]
  /** Colour behind the waves. */
  background?: string
  /** Seconds for the front wave to pass. The ones behind are slower. */
  speed?: number
  /** Height of the waves, from 0 (flat) to 1. */
  amplitude?: number
  /** How much of the box they fill, in percent. */
  height?: number
  /** Hang them from the top. */
  flip?: boolean
}

/** One wave drawn twice, side by side. Moving it by half its width ends where it began, so the loop has no seam. */
function path(layer: number, amplitude: number) {
  const points = Array.from({ length: 97 }, (_, i) => {
    const turn = (i / 48) * Math.PI * 2
    const y = 34 + layer * 12 + Math.sin(turn + layer * 2.1) * 16 * amplitude + Math.sin(turn * 2 + layer) * 7 * amplitude
    return `${i * 25} ${y.toFixed(1)}`
  })
  return `M${points.join('L')}V100H0Z`
}

/** Waves in layers along one edge, each at its own pace. */
export function WaveLayers({ colors = ['#7dd3fc', '#38bdf8', '#0284c7'], background, speed = 14, amplitude = 0.6, height = 40, flip = false, className, style, children, ...props }: WaveLayersProps) {
  return (
    <div {...props} data-slot="wave-layers" className={cn('relative isolate overflow-hidden bg-sky-50 dark:bg-slate-950', className)} style={{ ...(background && { background }), ...style }}>
      <style href="wefik-wave-layers" precedence="default">{css}</style>
      <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 -z-10" style={{ height: `${height}%`, [flip ? 'top' : 'bottom']: 0, scale: flip ? '1 -1' : undefined }}>
        {colors.map((color, i) => (
          <svg key={i} viewBox="0 0 2400 100" preserveAspectRatio="none" data-back={i % 2 || undefined} className="wefik-wave absolute bottom-0 left-0 h-full w-[200%] min-w-[1600px]" style={{ '--time': `${Math.max(speed, 1) * (1 + (colors.length - 1 - i) * 0.6)}s`, fill: color } as React.CSSProperties}>
            <path d={path(i, amplitude)} />
          </svg>
        ))}
      </span>
      {children}
    </div>
  )
}
