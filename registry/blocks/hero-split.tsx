'use client'

import { DotGlobe } from '@/components/ui/dot-globe'
import { cn } from '@/lib/utils'

const css = `
@keyframes wefik-herosplit-in {
  from { opacity: 0; transform: translateY(18px); }
}
.wefik-herosplit-eyebrow { animation: wefik-herosplit-in 0.6s cubic-bezier(0.22, 1, 0.36, 1) 0.05s backwards; }
.wefik-herosplit-h1 { animation: wefik-herosplit-in 0.75s cubic-bezier(0.22, 1, 0.36, 1) 0.15s backwards; }
.wefik-herosplit-body { animation: wefik-herosplit-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.3s backwards; }
.wefik-herosplit-actions { animation: wefik-herosplit-in 0.7s cubic-bezier(0.22, 1, 0.36, 1) 0.45s backwards; }
.wefik-herosplit-vis { animation: wefik-herosplit-in 0.9s cubic-bezier(0.22, 1, 0.36, 1) 0.25s backwards; }
@media (prefers-reduced-motion: reduce) {
  .wefik-herosplit-eyebrow, .wefik-herosplit-h1, .wefik-herosplit-body,
  .wefik-herosplit-actions, .wefik-herosplit-vis { animation: none; }
}
.wefik-herosplit-btn {
  display: inline-flex; align-items: center; min-height: 2.75rem;
  padding: 0 1.5rem; border-radius: 999px;
  font-size: 0.9375rem; font-weight: 600; white-space: nowrap;
  transition: opacity 0.15s, transform 0.1s; text-decoration: none;
}
.wefik-herosplit-btn:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
.wefik-herosplit-btn:active { transform: scale(0.97); }
`

type Action = { label: string; href: string }

export type HeroSplitProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Short label above the headline. */
  eyebrow?: string
  /** Array of headline lines. */
  lines?: string[]
  /** Supporting paragraph. */
  body?: string
  /** Primary CTA button. */
  primary?: Action
  /** Secondary CTA button. */
  secondary?: Action
  /** Brand name shown at top left. */
  brand?: string
  /** Typeface. */
  font?: string
}

/** A split-screen hero: headline and CTAs on the left, an interactive DotGlobe on the right. */
export function HeroSplit({
  eyebrow = 'Cargo under sail',
  lines = ['The Atlantic,\nby the pallet.'],
  body = 'Firth and Forth carries coffee, wine and rum between nine ports on wind alone. Slower than a container ship, and a good deal quieter.',
  primary = { label: 'Book space', href: '#' },
  secondary = { label: 'See sailings', href: '#' },
  brand = 'Firth & Forth',
  font = 'system-ui, sans-serif',
  className,
  style,
  ...props
}: HeroSplitProps) {

  return (
    <>
      <style href="wefik-hero-split" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="hero-split"
        className={cn(
          'relative isolate flex min-h-[max(100svh,36rem)] flex-col overflow-hidden',
          'bg-slate-900 text-slate-50',
          className,
        )}
        style={{ fontFamily: font, ...style }}
      >
        {/* Nav */}
        <header className="mx-auto flex min-h-16 w-full max-w-7xl items-center justify-between px-5 md:px-10">
          <span className="text-lg font-bold tracking-tight text-cyan-400">{brand}</span>
          <nav aria-label="Main" className="hidden gap-6 text-sm font-medium text-slate-400 sm:flex">
            {['Routes', 'Sailings', 'Prices', 'About'].map((name) => (
              <a key={name} href="#" className="transition-colors hover:text-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current">
                {name}
              </a>
            ))}
          </nav>
        </header>

        {/* Main content */}
        <div className="mx-auto grid w-full max-w-7xl flex-1 grid-cols-1 items-center gap-10 px-5 py-12 lg:grid-cols-2 md:px-10">
          {/* Copy */}
          <div className="flex flex-col gap-6">
            {eyebrow && (
              <p className="wefik-herosplit-eyebrow w-fit rounded-full border border-cyan-700 bg-cyan-950 px-3 py-1 text-xs font-medium text-cyan-300">
                {eyebrow}
              </p>
            )}
            <h1 className="wefik-herosplit-h1 text-[clamp(2rem,5.5vw,3.5rem)] font-bold leading-[1.08] tracking-tight text-balance">
              {lines.map((line, i) => (
                <span key={i} className={i > 0 ? 'block' : ''}>{line.split('\n').map((s, j) => (
                  <span key={j} className={j > 0 ? 'block' : ''}>{s}</span>
                ))}</span>
              ))}
            </h1>
            <p className="wefik-herosplit-body max-w-[46ch] text-base leading-relaxed text-slate-400 md:text-lg">
              {body}
            </p>
            <div className="wefik-herosplit-actions flex flex-wrap gap-3">
              {primary && (
                <a href={primary.href} className="wefik-herosplit-btn bg-cyan-500 text-slate-900 hover:bg-cyan-400">
                  {primary.label}
                </a>
              )}
              {secondary && (
                <a href={secondary.href} className="wefik-herosplit-btn border border-slate-600 text-slate-200 hover:border-slate-400">
                  {secondary.label}
                </a>
              )}
            </div>
          </div>

          {/* Globe */}
          <div className="wefik-herosplit-vis relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-2xl border border-slate-700 bg-slate-800">
            <DotGlobe
              places={[
                [55.98, -3.17], // Leith
                [41.15, -8.62], // Porto
                [38.53, -28.63], // Horta, Azores
                [64.15, -21.94], // Reykjavik
                [44.65, -63.57], // Halifax
                [40.68, -74.02], // New York
                [13.1, -59.62], // Bridgetown, Barbados
                [-23.96, -46.33], // Santos
                [14.68, -17.43], // Dakar
              ]}
              routes={[
                [[55.98, -3.17], [41.15, -8.62]],
                [[41.15, -8.62], [38.53, -28.63]],
                [[38.53, -28.63], [40.68, -74.02]],
                [[55.98, -3.17], [64.15, -21.94]],
                [[64.15, -21.94], [44.65, -63.57]],
                [[41.15, -8.62], [14.68, -17.43]],
                [[14.68, -17.43], [13.1, -59.62]],
                [[13.1, -59.62], [40.68, -74.02]],
                [[14.68, -17.43], [-23.96, -46.33]],
              ]}
              color="#94a3b8"
              accent="#22d3ee"
              start={-38}
              tilt={22}
              speed={3}
              label="Globe with Firth and Forth's sailing routes across the Atlantic"
              className="h-full w-auto"
            />
          </div>
        </div>
      </section>
    </>
  )
}
