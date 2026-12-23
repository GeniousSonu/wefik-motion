'use client'

import { useState } from 'react'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
.wefik-price-toggle { display: inline-flex; align-items: center; gap: 10px; padding: 4px; background: color-mix(in srgb, currentColor 8%, transparent); border-radius: 999px; }
.wefik-price-toggle button { padding: 6px 16px; border-radius: 999px; border: none; background: none; cursor: pointer; font: inherit; font-size: 0.875rem; font-weight: 500; color: inherit; transition: background 0.2s, color 0.2s; }
.wefik-price-toggle button[data-active="true"] { background: #fff; color: #171717; box-shadow: 0 1px 3px rgb(0 0 0/.15); }
.dark .wefik-price-toggle button[data-active="true"] { background: #2c2c2e; color: #f0f0f0; }
.wefik-price-toggle button:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
.wefik-price-badge { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: 999px; font-size: 0.75rem; font-weight: 600; background: #dcfce7; color: #15803d; }
.dark .wefik-price-badge { background: #14532d; color: #86efac; }
.wefik-price-grid { display: grid; gap: 16px; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); }
.wefik-price-plan { border-radius: 20px; padding: 28px 24px; background: color-mix(in srgb, currentColor 5%, transparent); border: 1px solid color-mix(in srgb, currentColor 12%, transparent); position: relative; overflow: hidden; }
.wefik-price-plan[data-featured="true"] { background: #171717; color: #f0f0f0; border-color: transparent; }
.dark .wefik-price-plan[data-featured="true"] { background: #f0f0f0; color: #171717; }
.wefik-price-plan-name { font-size: 0.875rem; font-weight: 600; letter-spacing: 0.03em; text-transform: uppercase; opacity: 0.75; }
.wefik-price-amount { font-size: 2.5rem; font-weight: 800; letter-spacing: -0.04em; line-height: 1; margin: 12px 0 4px; display: flex; align-items: flex-start; gap: 2px; }
.wefik-price-currency { font-size: 1.25rem; font-weight: 700; margin-top: 6px; }
.wefik-price-period { font-size: 0.8125rem; opacity: 0.75; margin-top: 2px; }
.wefik-price-roll { display: grid; }
.wefik-price-roll > span { grid-area: 1/1; transition: opacity 0.25s, transform 0.25s; }
.wefik-price-roll > span[data-out] { opacity: 0; transform: translateY(-8px); }
.wefik-price-roll > span[data-in] { opacity: 0; transform: translateY(8px); }
.wefik-price-desc { font-size: 0.875rem; opacity: 0.65; line-height: 1.5; margin: 12px 0 20px; }
.wefik-price-features { list-style: none; padding: 0; margin: 0 0 24px; display: flex; flex-direction: column; gap: 8px; font-size: 0.875rem; }
.wefik-price-features li { display: flex; gap: 8px; align-items: flex-start; }
.wefik-price-check { flex: none; width: 16px; height: 16px; margin-top: 1px; }
.wefik-price-cta { width: 100%; padding: 10px 0; border-radius: 999px; border: 2px solid currentColor; background: none; cursor: pointer; font: inherit; font-weight: 600; color: inherit; transition: background 0.15s, color 0.15s; }
.wefik-price-plan[data-featured="true"] .wefik-price-cta { background: #f0f0f0; color: #171717; border-color: transparent; }
.dark .wefik-price-plan[data-featured="true"] .wefik-price-cta { background: #171717; color: #f0f0f0; }
.wefik-price-cta:hover { background: currentColor; color: #fff; }
.wefik-price-plan[data-featured="true"] .wefik-price-cta:hover { opacity: 0.85; }
.wefik-price-cta:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) { .wefik-price-roll > span, .wefik-price-toggle button { transition: none; } }
`

export type PriceTier = {
  name: string
  monthlyPrice: number
  yearlyPrice: number
  description: string
  features: string[]
  cta: string
  featured?: boolean
}

export type PriceCardProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  tiers: PriceTier[]
  currency?: string
  /** Label for the discount badge shown on the yearly toggle. */
  savingsBadge?: string
}

function RollingPrice({ value, motionSafe }: { value: number; motionSafe: boolean }) {
  const str = value === 0 ? 'Free' : String(value)
  return (
    <span className="wefik-price-roll">
      <span key={str} style={motionSafe ? undefined : undefined}>{str}</span>
    </span>
  )
}

/** Pricing tiers with a monthly/yearly switch and an animated price rollover. */
export function PriceCard({ tiers, currency = '$', savingsBadge = 'Save 20%', className, style, ...props }: PriceCardProps) {
  const motionSafe = useMotionSafe()
  const [yearly, setYearly] = useState(false)

  return (
    <>
      <style href="wefik-price-card" precedence="default">{css}</style>
      <div {...props} data-slot="price-card" className={cn('flex flex-col items-center gap-8', className)} style={style}>
        <div className="flex items-center gap-3">
          <div className="wefik-price-toggle" role="group" aria-label="Billing period">
            <button type="button" data-active={!yearly} onClick={() => setYearly(false)}>Monthly</button>
            <button type="button" data-active={yearly} onClick={() => setYearly(true)}>Yearly</button>
          </div>
          {yearly && <span className="wefik-price-badge">{savingsBadge}</span>}
        </div>
        <div className="wefik-price-grid w-full">
          {tiers.map((tier) => {
            const price = yearly ? tier.yearlyPrice : tier.monthlyPrice
            return (
              <div key={tier.name} className="wefik-price-plan" data-featured={!!tier.featured}>
                <div className="wefik-price-plan-name">{tier.name}</div>
                <div className="wefik-price-amount">
                  {price > 0 && <span className="wefik-price-currency">{currency}</span>}
                  <RollingPrice value={price} motionSafe={motionSafe} />
                </div>
                <div className="wefik-price-period">{price === 0 ? 'No card needed' : yearly ? 'per month, billed yearly' : 'per month'}</div>
                <p className="wefik-price-desc">{tier.description}</p>
                <ul className="wefik-price-features">
                  {tier.features.map((f) => (
                    <li key={f}>
                      <svg className="wefik-price-check" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeOpacity=".3" />
                        <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button type="button" className="wefik-price-cta">{tier.cta}</button>
              </div>
            )
          })}
        </div>
      </div>
    </>
  )
}
