import type { ComponentMeta } from '../types'

export const expandCard: ComponentMeta = {
  name: 'expand-card',
  title: 'Expand Card',
  description: 'A card that opens in place to reveal more content, with its height animated smoothly.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['accordion card', 'expand collapse', 'details card', 'toggle reveal', 'height animation', 'disclosure'],
  about: {
    use: 'Reach for this when you have a list of items that each have a short summary and optional details, like an FAQ, a feature list, or a file explorer. It keeps the page compact while giving curious readers more. Avoid it for content that needs to be scanned quickly across all items at once; a table or plain list is clearer then.',
    how: 'The body element starts at height 0 and transitions to its full content height on open. Because CSS cannot animate to `height: auto`, the component reads the inner div\'s offsetHeight on each toggle and sets the target explicitly, then resets to auto once the transition ends so the card reflows correctly if content changes. Reduced motion skips the transition.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/expand-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'title', type: 'string', description: 'Short title shown on the toggle row.' },
    { name: 'summary', type: 'string', description: 'One-line preview text visible when collapsed.' },
    { name: 'children', type: 'ReactNode', description: 'The extra content revealed on expand.' },
    { name: 'icon', type: 'ReactNode', description: 'Icon or image shown to the left of the title.' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Start open.' },
    { name: 'open', type: 'boolean', description: 'Controlled open state.' },
    { name: 'onOpenChange', type: '(open: boolean) => void', description: 'Called when the open state changes.' },
  ],
  controls: [
    { type: 'boolean', prop: 'defaultOpen', label: 'Default open', default: false },
    { type: 'text', prop: 'title', label: 'Title', default: 'How does billing work?' },
    { type: 'text', prop: 'summary', label: 'Summary', default: 'Charges appear at the end of each period.' },
  ],
  usage: `'use client'

import { ExpandCard } from '@/components/ui/expand-card'

export function Example() {
  return (
    <ExpandCard
      title="How does billing work?"
      summary="Charges appear at the end of each period."
    >
      <p className="text-sm leading-relaxed opacity-70">
        You are billed on the first day of each month for the previous month's usage. Invoices are sent
        to the email on your account. Unused credits roll over for up to 90 days.
      </p>
    </ExpandCard>
  )
}`,
  related: ['border-light-card', 'glass-card', 'profile-card'],
}
