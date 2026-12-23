'use client'

import { BentoGrid } from '@/components/ui/bento-grid'
import { cn } from '@/lib/utils'

const css = `
.wefik-fb-cell { display: flex; flex-direction: column; height: 100%; min-height: 220px; overflow: hidden; }
.wefik-fb-img { width: 100%; height: 160px; object-fit: cover; flex: none; }
.wefik-fb-body { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.5rem; flex: 1; }
.wefik-fb-label { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; opacity: 0.75; }
.wefik-fb-title { font-size: 1.0625rem; font-weight: 700; line-height: 1.3; }
.wefik-fb-desc { font-size: 0.875rem; line-height: 1.6; opacity: 0.65; }
.wefik-fb-tall .wefik-fb-img { height: auto; min-height: 240px; flex: 1 1 240px; }
`

export type FeatureCell = {
  /** Short badge above the title. */
  label: string
  /** Feature name. */
  title: string
  /** One to two sentence description. */
  description: string
  /** Grid columns to span (out of 12). */
  colSpan?: number
  /** Grid rows to span. */
  rowSpan?: number
  /** Image path shown at the top of the cell. */
  image?: string
}

export type FeatureBentoProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section eyebrow label. */
  eyebrow?: string
  /** Section headline. */
  heading?: React.ReactNode
  /** Feature cells. */
  features?: FeatureCell[]
}

const defaultFeatures: FeatureCell[] = [
  {
    label: 'The workshop',
    title: 'Space for every kind of repair',
    description: 'Twelve workbenches, three sewing machines, a forge corner and a fully-stocked tool library. Drop in on Saturdays or book a slot mid-week.',
    colSpan: 7,
    rowSpan: 2,
    image: '/images/landscapes/farm-hills.webp',
  },
  {
    label: 'The team',
    title: 'Expert fixers on hand',
    description: 'Our volunteers bring skills from electronics to upholstery. They guide, they teach, they help.',
    colSpan: 5,
    image: '/images/landscapes/green-ridges.webp',
  },
  {
    label: 'Parts shop',
    title: 'Components and consumables',
    description: 'Common fasteners, wire, fabric and solvents at cost price. No need to leave mid-repair.',
    colSpan: 5,
    image: '/images/landscapes/golden-terraces.webp',
  },
  {
    label: 'Community',
    title: 'Join a repair circle',
    description: 'Monthly evenings focused on a single craft: leather, bicycles, ceramics. Beginners always welcome.',
    colSpan: 6,
    image: '/images/landscapes/heather-mist.webp',
  },
  {
    label: 'Impact',
    title: '412 items saved from landfill',
    description: 'Since opening in March 2023. Each repair logged in our open registry so you can see the impact.',
    colSpan: 6,
    image: '/images/landscapes/rolling-meadows.webp',
  },
]

/** A capability overview in a bento grid where each cell has a photographic header. */
export function FeatureBento({
  eyebrow = 'The Fix Collective',
  heading = 'Everything your broken thing needs.',
  features = defaultFeatures,
  className,
  style,
  ...props
}: FeatureBentoProps) {

  return (
    <>
      <style href="wefik-feature-bento" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="feature-bento"
        className={cn('py-16 md:py-24', className)}
        style={style}
      >
        <div className="mx-auto w-full max-w-6xl px-5 md:px-8">
          {(eyebrow || heading) && (
            <div className="mb-10 max-w-2xl">
              {eyebrow && (
                <p className="mb-2 text-sm font-semibold text-amber-700 dark:text-amber-400">{eyebrow}</p>
              )}
              {heading && (
                <h2 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{heading}</h2>
              )}
            </div>
          )}
          <BentoGrid
            items={features.map((feature) => ({
              colSpan: feature.colSpan ?? 4,
              rowSpan: feature.rowSpan,
              className: cn(
                'wefik-fb-cell',
                feature.rowSpan && feature.rowSpan > 1 && 'wefik-fb-tall',
              ),
              children: (
                <>
                  {feature.image && (
                    <img src={feature.image} alt="" aria-hidden="true" className="wefik-fb-img" loading="lazy" />
                  )}
                  <div className="wefik-fb-body">
                    <p className="wefik-fb-label">{feature.label}</p>
                    <p className="wefik-fb-title">{feature.title}</p>
                    <p className="wefik-fb-desc">{feature.description}</p>
                  </div>
                </>
              ),
            }))}
          />
        </div>
      </section>
    </>
  )
}
