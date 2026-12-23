'use client'

import { PriceCard } from '@/components/ui/price-card'
import { cn } from '@/lib/utils'

const css = `
/* Force cards to equal widths so they align with the comparison table below */
[data-slot="pricing-table"] .wefik-price-grid { grid-template-columns: repeat(3, 1fr); }
@media (max-width: 640px) {
  [data-slot="pricing-table"] .wefik-price-grid { grid-template-columns: 1fr; }
}
.wefik-pt-compare { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
.wefik-pt-compare th { text-align: left; padding: 0.75rem 1rem; font-weight: 600; font-size: 0.75rem; letter-spacing: 0.04em; text-transform: uppercase; opacity: 0.75; border-bottom: 1px solid color-mix(in srgb, currentColor 10%, transparent); }
.wefik-pt-compare td { padding: 0.75rem 1rem; border-bottom: 1px solid color-mix(in srgb, currentColor 7%, transparent); vertical-align: middle; }
.wefik-pt-compare tr:last-child td { border-bottom: none; }
.wefik-pt-compare td:first-child { font-weight: 500; }
/* First column narrow, tier columns equal */
.wefik-pt-compare th:first-child,
.wefik-pt-compare td:first-child { width: 40%; }
.wefik-pt-check { display: inline-block; width: 18px; height: 18px; border-radius: 50%; background: #16a34a; color: #fff; text-align: center; line-height: 18px; font-size: 11px; font-weight: 700; }
.dark .wefik-pt-check { background: #4ade80; color: #052e16; }
.wefik-pt-dash { opacity: 0.3; }
`

type CompareRow = {
  feature: string
  /** true = check, false = dash, string = custom cell content */
  values: (boolean | string)[]
}

export type PricingTableProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section eyebrow. */
  eyebrow?: string
  /** Section headline. */
  heading?: React.ReactNode
  /** Pricing tiers passed to PriceCard. */
  tiers?: React.ComponentProps<typeof PriceCard>['tiers']
  /** Currency symbol. */
  currency?: string
  /** Shown beside the switch when yearly is chosen. */
  savingsBadge?: string
  /** Comparison table rows. */
  compareRows?: CompareRow[]
  /** Show the comparison table. */
  showComparison?: boolean
  /** Label for the comparison section. */
  comparisonHeading?: string
}

const defaultTiers: React.ComponentProps<typeof PriceCard>['tiers'] = [
  {
    name: 'Off-peak',
    monthlyPrice: 30,
    yearlyPrice: 25,
    description: 'Weekdays until four, for people who can get away.',
    features: ['Bouldering wall', 'Top rope and lead', 'Lockers', 'Cafe discount'],
    cta: 'Join off-peak',
  },
  {
    name: 'Any time',
    monthlyPrice: 42,
    yearlyPrice: 35,
    description: 'Unlimited visits plus discounts on courses and gear.',
    features: ['Every session, every day', 'Free gear hire', 'Course discounts', 'Two guest passes a month', 'Members newsletter'],
    cta: 'Join any time',
    featured: true,
  },
  {
    name: 'Household',
    monthlyPrice: 78,
    yearlyPrice: 65,
    description: 'Two adults and all the children who live with you.',
    features: ['Everything in Any time', 'A locker of your own', 'Priority booking', 'Evenings with the route setters', 'Free belay course'],
    cta: 'Join together',
  },
]

const defaultCompareRows: CompareRow[] = [
  { feature: 'Bouldering wall', values: [true, true, true] },
  { feature: 'Top rope and lead', values: [true, true, true] },
  { feature: 'Gear hire', values: ['Paid', 'Free', 'Free'] },
  { feature: 'Guest passes', values: [false, '2 / month', '4 / month'] },
  { feature: 'Course discount', values: [false, '10%', '20%'] },
  { feature: 'Free locker', values: [false, false, 'Yours to keep'] },
  { feature: 'Priority booking', values: [false, false, true] },
  { feature: 'Route-setter access', values: [false, false, true] },
]

function Cell({ value }: { value: boolean | string }) {
  if (value === true) return <span className="wefik-pt-check" aria-label="Included">&#10003;</span>
  if (value === false) return <span className="wefik-pt-dash" aria-label="Not included">&#8211;</span>
  return <>{value}</>
}

/** Pricing tiers with a monthly/yearly toggle and a feature comparison table. */
export function PricingTable({
  eyebrow = 'Membership',
  heading = 'Pick a plan, start climbing.',
  tiers = defaultTiers,
  currency = '£',
  savingsBadge = 'Two months free',
  compareRows = defaultCompareRows,
  showComparison = true,
  comparisonHeading = 'What is included',
  className,
  style,
  ...props
}: PricingTableProps) {

  return (
    <>
      <style href="wefik-pricing-table" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="pricing-table"
        className={cn('py-16 md:py-24', className)}
        style={style}
      >
        <div className="mx-auto w-full max-w-5xl px-5 md:px-8">
          {(eyebrow || heading) && (
            <div className="mb-10 text-center">
              {eyebrow && (
                <p className="mb-2 text-sm font-semibold text-orange-700 dark:text-orange-400">{eyebrow}</p>
              )}
              {heading && (
                <h2 className="text-2xl font-bold tracking-tight md:text-3xl">{heading}</h2>
              )}
            </div>
          )}

          <PriceCard tiers={tiers} currency={currency} savingsBadge={savingsBadge} />

          {showComparison && compareRows.length > 0 && (
            <div className="mt-16">
              {comparisonHeading && (
                <h3 className="mb-6 text-lg font-semibold">{comparisonHeading}</h3>
              )}
              <div className="overflow-x-auto rounded-xl border border-neutral-200 dark:border-neutral-800">
                <table className="wefik-pt-compare">
                  <thead>
                    <tr>
                      <th scope="col">Feature</th>
                      {tiers.map((tier) => (
                        <th key={tier.name} scope="col">{tier.name}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {compareRows.map((row) => (
                      <tr key={row.feature}>
                        <td>{row.feature}</td>
                        {row.values.map((v, i) => (
                          <td key={i}><Cell value={v} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  )
}
