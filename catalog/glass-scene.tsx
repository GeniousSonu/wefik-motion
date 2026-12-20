'use client'

import { cn } from '@/lib/utils'

// One strong colour, deeper towards a corner, with a soft bloom of light drifting near the top. The bloom gives the
// glass something to bend, so the lens and its colour fringe show without a busy picture behind them.
const css = `@keyframes wefik-glass-bloom { from { transform: translate(-6%, 4%) scale(1); } to { transform: translate(6%, -4%) scale(1.12); } }
.wefik-glass-bloom { animation: wefik-glass-bloom 14s ease-in-out infinite alternate; }
@media (prefers-reduced-motion: reduce) { .wefik-glass-bloom { animation: none; } }`

export const tones = {
  rose: { base: 'linear-gradient(165deg, #f7a1b0 0%, #ef6a86 45%, #d81e4c 100%)', bloom: 'rgba(255, 226, 232, 0.85)' },
  cyan: { base: 'linear-gradient(160deg, #3fd6f2 0%, #19bfe3 45%, #0a7fae 100%)', bloom: 'rgba(214, 248, 255, 0.8)' },
  lime: { base: 'linear-gradient(160deg, #a6e83a 0%, #82cc26 45%, #3f7d12 100%)', bloom: 'rgba(236, 255, 200, 0.8)' },
  violet: { base: 'linear-gradient(160deg, #b9a2ff 0%, #8c6cf6 45%, #4a2bbf 100%)', bloom: 'rgba(236, 228, 255, 0.8)' },
} as const

export function GlassScene({ tone = 'rose', className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  const { base, bloom } = tones[tone]
  return (
    <div className={cn('relative isolate grid h-full min-h-52 w-full place-items-center overflow-hidden rounded-md p-6', className)} style={{ backgroundImage: base }}>
      <style href="wefik-glass-scene" precedence="default">
        {css}
      </style>
      <div
        aria-hidden="true"
        className="wefik-glass-bloom pointer-events-none absolute -top-1/4 left-1/4 -z-10 aspect-square w-[85%]"
        style={{ backgroundImage: `radial-gradient(closest-side, ${bloom}, transparent)` }}
      />
      {/* A faint shade in the far corner, so the colour has depth like the light is coming from above. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(120%_90%_at_0%_100%,rgb(0_0_0/0.18),transparent_60%)]" />
      {children}
    </div>
  )
}
