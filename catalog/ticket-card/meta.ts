import type { ComponentMeta } from '../types'

export const ticketCard: ComponentMeta = {
  name: 'ticket-card',
  title: 'Ticket Card',
  description: 'A perforated event ticket with a stub that tears off on click.',
  category: 'cards',
  addedIn: '0.4.0',
  tags: ['event ticket', 'concert ticket', 'perforated', 'tear off stub', 'boarding pass', 'voucher card'],
  about: {
    use: 'A purely presentational pattern for confirmation screens, invitations, or collectible moments in a product. Use it after a purchase or booking to signal that something tangible was acquired. It is playful and attention-drawing, so it works best as a hero moment rather than in a list of many items.',
    how: 'The perforation is a dashed repeating gradient on the main/stub boundary. The circles cut-outs are absolutely positioned divs. The stub is a real button with aria-pressed and aria-label. The tear animation shakes the stub briefly before dimming it. No clip-path or complex masks ; the visual is pure border and background trickery.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/ui/ticket-card.tsx', type: 'registry:ui' }],
  props: [
    { name: 'eventName', type: 'string', description: 'Name of the event, shown prominently.' },
    { name: 'venue', type: 'string', description: 'Venue name or city.' },
    { name: 'date', type: 'string', description: 'Formatted date string.' },
    { name: 'time', type: 'string', description: 'Formatted time string.' },
    { name: 'seat', type: 'string', description: 'Seat designation.' },
    { name: 'gate', type: 'string', description: 'Gate or entrance.' },
    { name: 'code', type: 'string', default: "'A1'", description: 'Short code shown vertically on the stub.' },
    { name: 'accentColor', type: 'string', description: 'Accent colour for the ticket background.' },
  ],
  controls: [
    { type: 'text', prop: 'eventName', label: 'Event', default: 'Orbital Futures Festival' },
    { type: 'text', prop: 'venue', label: 'Venue', default: 'The Roundhouse, London' },
    { type: 'text', prop: 'date', label: 'Date', default: '12 July 2026' },
    { type: 'text', prop: 'time', label: 'Time', default: '19:30' },
    { type: 'text', prop: 'seat', label: 'Seat', default: 'D14' },
    { type: 'text', prop: 'gate', label: 'Gate', default: 'West' },
    { type: 'text', prop: 'code', label: 'Code', default: 'A1' },
    { type: 'color', prop: 'accentColor', label: 'Accent colour', default: '' },
  ],
  playable: true,
  usage: `'use client'

import { TicketCard } from '@/components/ui/ticket-card'

export function Example() {
  return (
    <TicketCard
      eventName="Orbital Futures Festival"
      venue="The Roundhouse, London"
      date="12 July 2026"
      time="19:30"
      seat="D14"
      gate="West"
    />
  )
}`,
  related: ['expand-card', 'swipe-deck', 'border-light-card'],
}
