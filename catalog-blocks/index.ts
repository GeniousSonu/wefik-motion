import { dustWorks } from './dust-works/meta'
import { stillwater } from './stillwater/meta'
import { mosaic } from './mosaic/meta'
import { showreel } from './showreel/meta'
import { spindle } from './spindle/meta'
import { heroSplit } from './hero-split/meta'
import { heroCentered } from './hero-centered/meta'
import { featureBento } from './feature-bento/meta'
import { pricingTable } from './pricing-table/meta'
import { faqSection } from './faq-section/meta'
import { quotesSection } from './quotes-section/meta'
import { statsBand } from './stats-band/meta'
import { ctaBanner } from './cta-banner/meta'
import { contactSection } from './contact-section/meta'
import { siteFooter } from './site-footer/meta'
import { launchPage } from './launch-page/meta'
import { studioPage } from './studio-page/meta'
import { eventPage } from './event-page/meta'
import type { BlockMeta } from './types'

/** Where a block's page lives. */
export const blockHref = ({ name, kind }: { name: string; kind?: string }) => (kind === 'landing' ? `/landing-pages/${name}` : `/blocks/${name}`)

export const blocks: BlockMeta[] = [
  mosaic,
  spindle,
  showreel,
  dustWorks,
  stillwater,
  heroSplit,
  heroCentered,
  featureBento,
  pricingTable,
  faqSection,
  quotesSection,
  statsBand,
  ctaBanner,
  contactSection,
  siteFooter,
  launchPage,
  studioPage,
  eventPage,
]
