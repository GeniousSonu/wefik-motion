import type { BlockMeta } from '../types'

export const eventPage: BlockMeta = {
  name: 'event-page',
  title: 'Print Fair',
  description: 'A loud one-day event page with a programme people can plan their day from: pick sessions, see what clashes, keep a list.',
  kind: 'landing',
  addedIn: '0.4.0',
  tags: ['event landing page', 'conference website', 'festival', 'schedule', 'ticket page'],
  about: {
    use: 'For a fair, a festival or a small conference, where people arrive with two questions: is it for me, and what will I see. The programme does real work, so it is worth filling in properly. The look is a two-colour poster and takes any pair of strong colours. For a week of parallel tracks you will want a proper timetable behind it.',
    how: 'The programme is plain React state: chosen sessions are compared by start and end time, and anything that overlaps says what it clashes with. The opening is one WASP timeline that ends with a stamp hitting the page. The board, ring, band and falling footer are Split Flap, Circular Text, Text Ticker and Gravity Text. Reduced motion shows the poster finished.',
  },
  dependencies: [],
  registryDependencies: ['utils', 'use-wasp', 'wasp', 'wasp-scroll', 'circular-text', 'gravity-text', 'split-flap', 'text-ticker'],
  files: [{ path: 'registry/blocks/event-page.tsx', type: 'registry:component' }],
  props: [
    { name: 'name', type: 'string', default: '\'Inkwell\'', description: 'Name of the event. Seven letters or so fill the width.' },
    { name: 'date', type: 'string', default: '\'Sat 17 May\'', description: 'Up to ten characters, for the board.' },
    { name: 'place', type: 'string', default: '\'Old Tram Depot\'', description: 'Up to fourteen characters, for the board.' },
    { name: 'text', type: 'string', description: 'One sentence about it.' },
    { name: 'sessions', type: 'FairSession[]', description: 'The programme, each { start, end, title, who, room }.' },
    { name: 'tickets', type: 'FairTicket[]', description: 'Each { name, price, text }.' },
    { name: 'makers', type: 'string[]', description: 'Short phrases for the running band.' },
    { name: 'href', type: 'string', default: '\'#tickets\'', description: 'Where the ticket buttons lead.' },
  ],
  usage: `import { EventPage } from '@/components/event-page'

export function Example() {
  return <EventPage name="Inkwell" date="Sat 17 May" place="Old Tram Depot" href="https://example.com/tickets" />
}`,
}
