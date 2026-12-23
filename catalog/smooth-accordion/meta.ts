import type { ComponentMeta } from '../types'

export const smoothAccordion: ComponentMeta = {
  name: 'smooth-accordion',
  title: 'Smooth Accordion',
  description: 'An accordion whose panels animate to their natural height using CSS grid, with correct heading levels and ARIA.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['accordion', 'collapse', 'faq', 'expand', 'disclosure', 'height animation', 'details'],
  about: {
    use: 'An accordion fits when you have a list of questions, settings groups, or sections where most users will not read everything. Single mode (one open at a time) is simpler; multiple mode is better when users compare answers across items.',
    how: 'Each panel is a grid container that animates grid-template-rows from 0fr to 1fr ; a modern CSS trick that lets height expand to exactly what the content needs, with no JavaScript measurements. The trigger is a button inside a heading element so the structure reads correctly in screen-reader landmark navigation. Reduced motion cuts the transition.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/smooth-accordion.tsx', type: 'registry:ui' }],
  props: [
    { name: 'mode', type: "'single' | 'multiple'", default: "'single'", description: 'Whether one or many items can be open at once.' },
    { name: 'value', type: 'string[]', description: 'Controlled open item values.' },
    { name: 'defaultValue', type: 'string[]', default: '[]', description: 'Initially open items (uncontrolled).' },
    { name: 'onChange', type: '(value: string[]) => void', description: 'Called when open items change.' },
    { name: 'headingLevel', type: '2 | 3 | 4 | 5 | 6', default: '3', description: 'Heading element for triggers ; choose the level that fits the page hierarchy.' },
  ],
  controls: [
    { type: 'select', prop: 'mode', label: 'Mode', options: ['single', 'multiple'], default: 'single' },
    { type: 'select', prop: 'headingLevel', label: 'Heading level', options: ['2', '3', '4'], default: '3', demoOnly: true },
  ],
  snippet: {
    children: `<SmoothAccordionItem value="item-1" title="First question">
  Your answer here.
</SmoothAccordionItem>`,
  },
  usage: `import { SmoothAccordion, SmoothAccordionItem } from '@/components/ui/smooth-accordion'

export function Example() {
  return (
    <SmoothAccordion mode="single">
      <SmoothAccordionItem value="q1" title="What is included in the free plan?">
        The free plan includes up to 3 projects, 5 collaborators, and 1 GB of storage.
      </SmoothAccordionItem>
      <SmoothAccordionItem value="q2" title="Can I export my data?">
        Yes. All plans support CSV and JSON export from the settings page.
      </SmoothAccordionItem>
    </SmoothAccordion>
  )
}`,
  related: ['spring-tooltip', 'progress-steps', 'swipe-row'],
}
