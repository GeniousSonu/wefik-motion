import type { BlockMeta } from '../types'

export const siteFooter: BlockMeta = {
  name: 'site-footer',
  title: 'Site Footer',
  description: 'A footer with columns of links, a newsletter field, the small print and your name set as wide as the page.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/blocks/site-footer.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['footer', 'site footer', 'newsletter', 'navigation', 'wordmark', 'legal'],
  about: {
    use: 'For the end of every page of a site with more than a handful of pages. Three columns of four links is plenty. The large name is there to close the page with some weight, so it works best when it is short.',
    how: 'The columns stack on phones. The large name is sized by its number of letters and the width of the footer, so it fits on any screen, and it is hidden from screen readers because the name is already there above. The thank-you waits for your onSubscribe to resolve, and a rejection shows an error instead.',
  },
  props: [
    { name: 'brand', type: 'string', default: '\'Millbrook Orchard\'', description: 'Brand name shown as the giant wordmark and in the newsletter column.' },
    { name: 'columns', type: 'NavColumn[]', description: 'Navigation columns.' },
    { name: 'newsletterHeading', type: 'string', default: '\'Orchard news\'', description: 'Newsletter section heading.' },
    { name: 'newsletterBody', type: 'string', default: '\'Harvest dates, work parties and new varieties. A few emails a year.\'', description: 'Newsletter description.' },
    { name: 'emailPlaceholder', type: 'string', default: '\'you@example.com\'', description: 'Newsletter email placeholder.' },
    { name: 'submitLabel', type: 'string', default: '\'Subscribe\'', description: 'Newsletter submit label.' },
    { name: 'onSubscribe', type: '(email: string) => void | Promise<void>', description: 'Called with the email address. Return a promise to have the thank-you wait for it; a rejection shows an error.' },
    { name: 'legal', type: 'string', default: '`\\u00a9 ${new Date().getFullYear()} Millbrook Community Orchard. Registered charity.`', description: 'Small print below the columns.' },
    { name: 'legalLinks', type: 'NavLink[]', description: 'Links in the small print row.' },
  ],
  usage: `'use client'

import { SiteFooter } from '@/components/site-footer'

export function Example() {
  return (
    <SiteFooter
      brand="Harbour"
      columns={[
        { heading: 'Visit', links: [{ label: 'Opening times', href: '/times' }, { label: 'Find us', href: '/map' }] },
        { heading: 'About', links: [{ label: 'The building', href: '/building' }, { label: 'Press', href: '/press' }] },
      ]}
      onSubscribe={async (email) => {
        await fetch('/api/subscribe', { method: 'POST', body: JSON.stringify({ email }) })
      }}
      legal="© 2026 Harbour"
    />
  )
}`,
}
