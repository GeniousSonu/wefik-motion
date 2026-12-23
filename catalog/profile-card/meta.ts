import type { ComponentMeta } from '../types'

export const profileCard: ComponentMeta = {
  name: 'profile-card',
  title: 'Profile Card',
  description: 'An avatar and name that expand on hover or focus to reveal a bio, links, and stats.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['team member', 'author card', 'person card', 'bio card', 'avatar expand', 'hover reveal'],
  about: {
    use: 'Best for team pages, blog author credits, or contributor lists where most visitors just need a name and face but some want to dig deeper. The expand keeps the page compact while rewarding curiosity. Avoid using it when the full bio needs to be visible at a glance, such as a conference speaker page; a plain card is better there.',
    how: 'The face row is a button with aria-expanded. The body panel animates from height 0 to its content height using the same technique as ExpandCard: reading offsetHeight at toggle time and resetting to auto after the transition ends. Stats appear only when open to avoid layout jank. Mouse hover expands without committing; click or key toggles it locked.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/profile-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'name', type: 'string', description: 'Full name shown on the face row.' },
    { name: 'role', type: 'string', description: 'Short role or title below the name.' },
    { name: 'avatar', type: 'ReactNode', description: 'Image or placeholder shown as the avatar.' },
    { name: 'bio', type: 'string', description: 'Short bio shown in the expanded panel.' },
    { name: 'links', type: 'ProfileLink[]', description: 'List of labelled links with optional icons.' },
    { name: 'stats', type: 'ProfileStat[]', description: 'Key metrics shown at the bottom when open.' },
    { name: 'defaultOpen', type: 'boolean', default: 'false', description: 'Start expanded.' },
  ],
  controls: [
    { type: 'boolean', prop: 'defaultOpen', label: 'Default open', default: false },
    { type: 'text', prop: 'name', label: 'Name', default: 'Mara Okafor' },
    { type: 'text', prop: 'role', label: 'Role', default: 'Product designer' },
  ],
  usage: `'use client'

import { ProfileCard } from '@/components/ui/profile-card'

export function Example() {
  return (
    <ProfileCard
      name="Mara Okafor"
      role="Product designer"
      bio="Mara shapes how people move through complex workflows. She spent three years at a healthcare startup before moving to tooling."
      stats={[{ value: '48', label: 'Projects' }, { value: '3.2k', label: 'Followers' }]}
    />
  )
}`,
  related: ['fan-cards', 'expand-card', 'swipe-deck'],
}
