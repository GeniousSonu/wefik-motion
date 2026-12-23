'use client'

import { cn } from '@/lib/utils'

export type SoftGradientProps = React.ComponentProps<'div'> & {
  /** First accent colour. */
  colorA?: string
  /** Second accent colour. */
  colorB?: string
  /** Third accent colour. */
  colorC?: string
  /** Background base colour. */
  background?: string
  /** Add film grain to the surface. */
  grain?: boolean
  /** Animation speed — 1 is default, 0 stops motion. */
  speed?: number
}

export function SoftGradient({
  colorA = '#f97316',
  colorB = '#0ea5e9',
  colorC = '#10b981',
  background,
  grain = true,
  speed = 1,
  className,
  style,
  children,
  ...props
}: SoftGradientProps) {
  const dur = (s: number) => (speed > 0 ? `${s / speed}s` : '0s')
  return (
    <div
      {...props}
      style={{ ...(background && { background }), ...style }}
      className={cn('relative isolate overflow-hidden bg-neutral-50 dark:bg-[#0c0a14]', className)}
    >
      <style href="wefik-soft-gradient" precedence="default">{`
@keyframes wefik-sg-a {
  0%,100% { transform: translate(-10%,-15%) scale(1.1); }
  33%      { transform: translate(8%, 20%) scale(1.25); }
  66%      { transform: translate(18%,-8%) scale(0.95); }
}
@keyframes wefik-sg-b {
  0%,100% { transform: translate(20%, 10%) scale(1.15); }
  40%     { transform: translate(-15%, 25%) scale(1.3); }
  70%     { transform: translate(5%,-20%) scale(0.9); }
}
@keyframes wefik-sg-c {
  0%,100% { transform: translate(-5%, 30%) scale(1.2); }
  50%     { transform: translate(22%,-10%) scale(1); }
}
@media (prefers-reduced-motion: reduce) {
  .wefik-sg-blob { animation: none !important; }
}
`}</style>
      {/* Blobs */}
      <span
        aria-hidden="true"
        className="wefik-sg-blob pointer-events-none absolute inset-0 -z-10 opacity-50"
        style={{
          background: `radial-gradient(60% 60% at 40% 40%, ${colorA}, transparent 70%)`,
          animation: `wefik-sg-a ${dur(14)} ease-in-out infinite`,
        }}
      />
      <span
        aria-hidden="true"
        className="wefik-sg-blob pointer-events-none absolute inset-0 -z-10 opacity-40"
        style={{
          background: `radial-gradient(55% 55% at 60% 60%, ${colorB}, transparent 70%)`,
          animation: `wefik-sg-b ${dur(18)} ease-in-out infinite`,
        }}
      />
      <span
        aria-hidden="true"
        className="wefik-sg-blob pointer-events-none absolute inset-0 -z-10 opacity-30"
        style={{
          background: `radial-gradient(50% 50% at 50% 70%, ${colorC}, transparent 70%)`,
          animation: `wefik-sg-c ${dur(22)} ease-in-out infinite`,
        }}
      />
      {/* Film grain via SVG feTurbulence */}
      {grain && (
        <>
          <svg aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 h-0 w-0" xmlns="http://www.w3.org/2000/svg">
            <filter id="wefik-sg-grain" colorInterpolationFilters="linearRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" stitchTiles="stitch" />
              <feColorMatrix type="saturate" values="0" />
              <feBlend in="SourceGraphic" mode="overlay" result="blend" />
              <feComposite in="blend" in2="SourceGraphic" operator="in" />
            </filter>
          </svg>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 opacity-[0.07]"
            style={{ filter: 'url(#wefik-sg-grain)', backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'300\' height=\'300\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'300\' height=\'300\' filter=\'url(%23n)\' opacity=\'1\'/%3E%3C/svg%3E")' }}
          />
        </>
      )}
      {children}
    </div>
  )
}
