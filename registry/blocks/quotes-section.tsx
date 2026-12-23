'use client'

import { QuoteWall } from '@/components/ui/quote-wall'
import { useMotionSafe } from '@/hooks/wefik/use-motion-safe'
import { cn } from '@/lib/utils'

const css = `
/* Fade the top and bottom of the scrolling wall */
.wefik-quotes-wall-wrap {
  position: relative;
}
.wefik-quotes-wall-wrap::before,
.wefik-quotes-wall-wrap::after {
  content: '';
  position: absolute;
  left: 0; right: 0; height: 80px;
  pointer-events: none; z-index: 10;
}
.wefik-quotes-wall-wrap::before {
  top: 0;
  background: linear-gradient(to bottom, var(--qs-bg, #fff), transparent);
}
.wefik-quotes-wall-wrap::after {
  bottom: 0;
  background: linear-gradient(to top, var(--qs-bg, #fff), transparent);
}
.dark .wefik-quotes-wall-wrap {
  --qs-bg: #0a0a0a;
}
`

export type SectionQuote = {
  /** The testimonial text. Keep under 160 characters. */
  text: string
  /** Person's name. */
  author: string
  /** Their role or relationship to the place. */
  role: string
}

export type QuotesSectionProps = Omit<React.ComponentProps<'section'>, 'children'> & {
  /** Section headline. */
  heading?: React.ReactNode
  /** Array of testimonials. */
  quotes?: SectionQuote[]
  /** Columns in the wall. */
  columns?: 2 | 3
  /** Visible height of the wall in pixels. */
  wallHeight?: number
}

const defaultQuotes: SectionQuote[] = [
  { text: "The sourdough on Saturday is the reason I set an alarm on my day off.", author: "Fen Okoye", role: "Regular Saturday customer" },
  { text: "Best cinnamon bun in the city, full stop. The queue moves fast.", author: "Harriet Lund", role: "Pastry enthusiast" },
  { text: "I ordered a birthday cake on three days notice and it was the star of the table.", author: "Roberto Mancini", role: "Birthday boy, age 7" },
  { text: "The almond croissant has ruined every other bakery for me. I am at peace with this.", author: "Yuki Tanaka", role: "Morning commuter" },
  { text: "They actually told me when the spelt loaf would be out of the oven. That is rare.", author: "Clare Ashworth", role: "Weekend regular" },
  { text: "Gluten-free options that taste like they belong there, not like an afterthought.", author: "Priya Nair", role: "Coeliac since 2018" },
  { text: "The smell from the door alone is worth the detour.", author: "Marcus Webb", role: "Delivery driver" },
  { text: "Bought a loaf on Monday. It was still good on Thursday. That never happens.", author: "Lena Hoffmann", role: "Baker at home" },
  { text: "The walnut bread changed my relationship with toast. I do not exaggerate.", author: "Dakarai Sithole", role: "Toast researcher" },
]

/** A section of scrolling quotes from customers. */
export function QuotesSection({
  heading = "What people say about Ovington's",
  quotes = defaultQuotes,
  columns = 3,
  wallHeight = 380,
  className,
  style,
  ...props
}: QuotesSectionProps) {
  const motionSafe = useMotionSafe()

  return (
    <>
      <style href="wefik-quotes-section" precedence="default">{css}</style>
      <section
        {...props}
        data-slot="quotes-section"
        className={cn('overflow-hidden py-14 md:py-20', className)}
        style={style}
      >
        <div className="mx-auto w-full max-w-7xl px-5 md:px-8">
          {heading && (
            <h2 className="mb-8 text-2xl font-bold tracking-tight text-balance md:text-3xl max-w-xl">
              {heading}
            </h2>
          )}
        </div>
        <div className="wefik-quotes-wall-wrap">
          <QuoteWall
            quotes={quotes}
            columns={columns}
            height={wallHeight}
            baseDuration={motionSafe ? 32 : 9999}
            className="mx-auto w-full max-w-7xl px-5 md:px-8"
          />
        </div>
      </section>
    </>
  )
}
