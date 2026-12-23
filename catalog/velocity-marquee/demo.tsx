'use client'

import { VelocityMarquee, type VelocityMarqueeProps } from '@/components/ui/velocity-marquee'

const words = ['Valley', 'Summit', 'Ridge', 'Basin', 'Canyon', 'Plateau']
const places = ['Mendoza', 'Oaxaca', 'Lisbon', 'Tbilisi', 'Taipei', 'Reykjavik', 'Marrakech', 'Chiang Mai']

export default function VelocityMarqueeDemo(props: VelocityMarqueeProps) {
  return (
    <div className="w-full overflow-x-hidden" style={{ minHeight: 1600 }}>
      <div className="px-8 pb-10 pt-20">
        <p className="mb-16 text-sm font-medium text-neutral-600 dark:text-neutral-300">
          Scroll slowly, then fast. Speed and skew follow your velocity.
        </p>
      </div>

      <VelocityMarquee {...props} className="border-y border-neutral-200 py-6 dark:border-neutral-800">
        {words.map((word) => (
          <span
            key={word}
            className="mx-10 font-[family-name:var(--font-instrument-serif)] text-5xl font-normal text-neutral-900 dark:text-neutral-100"
          >
            {word} ·
          </span>
        ))}
      </VelocityMarquee>

      <div className="px-8 py-24">
        <p className="mx-auto max-w-md text-center text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
          At rest the marquee returns to its baseline pace. At speed the letters lean with the motion.
        </p>
      </div>

      <VelocityMarquee {...props} direction={props.direction === 'right' ? 'left' : 'right'} className="border-y border-neutral-200 py-5 dark:border-neutral-800">
        {places.map((name) => (
          <span
            key={name}
            className="mx-10 font-[family-name:var(--font-space-grotesk)] text-2xl font-semibold text-neutral-900 dark:text-neutral-100"
          >
            {name} /
          </span>
        ))}
      </VelocityMarquee>

      <div className="px-8 py-24" />
    </div>
  )
}
