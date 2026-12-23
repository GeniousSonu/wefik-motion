'use client'

import { useRef } from 'react'
import { useWasp } from '@/hooks/wefik/use-wasp'
import { onScroll } from '@/lib/wefik/wasp-scroll'
import { cn } from '@/lib/utils'

export interface StickyStep {
  /** Short step label shown in the right column. */
  label: string
  /** Descriptive text for this step. */
  body: string
  /** Image src to show in the sticky left panel when this step is active. */
  image: string
  /** Alt text for the image. */
  imageAlt?: string
}

export type StickyStepsProps = Omit<React.HTMLAttributes<HTMLDivElement>, 'children'> & {
  steps: StickyStep[]
  /** Height in pixels for each text step, controlling how long each panel stays. */
  stepHeight?: number
}

/**
 * A pinned image panel whose picture changes as the matching text step scrolls into view.
 * Classic for feature walkthroughs and product tours.
 */
export function StickySteps({ steps, stepHeight = 300, className, style, ...props }: StickyStepsProps) {
  const imgRefs = useRef<(HTMLImageElement | null)[]>([])
  const dotRefs = useRef<(HTMLDivElement | null)[]>([])

  const root = useWasp<HTMLDivElement>(
    (el) => {
      steps.forEach((_, i) => {
        const stepEl = el.querySelector<HTMLElement>(`[data-step="${i}"]`)
        if (!stepEl) return

        onScroll({
          trigger: stepEl,
          start: 'top 50%',
          end: 'bottom 50%',
          onEnter() { activate(i) },
          onEnterBack() { activate(i) },
          onLeaveBack() { if (i > 0) activate(i - 1) },
        })
      })

      function activate(active: number) {
        imgRefs.current.forEach((img, i) => {
          if (!img) return
          img.style.opacity = i === active ? '1' : '0'
          img.style.transform = i === active ? 'scale(1)' : 'scale(1.03)'
        })
        dotRefs.current.forEach((dot, i) => {
          if (!dot) return
          dot.style.background = i === active ? 'currentColor' : 'transparent'
        })
      }

      activate(0)
    },
    [steps, stepHeight],
  )

  return (
    <div
      {...props}
      ref={root}
      data-slot="sticky-steps"
      className={cn('flex gap-8', className)}
      style={style}
    >
      {/* sticky left: image panel */}
      <div
        className="hidden md:block"
        style={{ width: '55%', flexShrink: 0 }}
      >
        <div className="sticky top-16 overflow-hidden rounded-2xl bg-neutral-100 dark:bg-neutral-900" style={{ height: 420 }}>
          {steps.map((step, i) => (
            <img
              key={i}
              ref={(el) => { imgRefs.current[i] = el }}
              src={step.image}
              alt={step.imageAlt ?? step.label}
              className="absolute inset-0 h-full w-full object-cover"
              style={{
                opacity: 0,
                transform: 'scale(1.03)',
                transition: 'opacity 0.5s ease, transform 0.5s ease',
                willChange: 'opacity, transform',
              }}
            />
          ))}
        </div>
      </div>

      {/* right: text steps */}
      <div className="flex-1 pb-32 pt-10">
        {steps.map((step, i) => (
          <div
            key={i}
            data-step={i}
            className="flex items-start gap-4"
            style={{ minHeight: stepHeight, paddingBottom: 48 }}
          >
            {/* step dot */}
            <div className="mt-1 flex flex-col items-center gap-1" style={{ width: 24, flexShrink: 0 }}>
              <div
                ref={(el) => { dotRefs.current[i] = el }}
                className="h-4 w-4 rounded-full border-2 border-current transition-colors duration-300"
                style={{ background: 'transparent' }}
              />
              {i < steps.length - 1 && (
                <div className="flex-1 w-px bg-neutral-200 dark:bg-neutral-800" style={{ minHeight: 40 }} />
              )}
            </div>

            <div>
              <h3 className="mb-2 font-[family-name:var(--font-space-grotesk)] text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                {step.label}
              </h3>
              <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{step.body}</p>

              {/* mobile: show image inline */}
              <div className="mt-4 overflow-hidden rounded-xl md:hidden" style={{ height: 220 }}>
                <img src={step.image} alt={step.imageAlt ?? step.label} className="h-full w-full object-cover" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
