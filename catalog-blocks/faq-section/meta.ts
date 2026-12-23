import type { BlockMeta } from '../types'

export const faqSection: BlockMeta = {
  name: 'faq-section',
  title: 'FAQ Section',
  description: 'Questions and answers that open one at a time, with a search field that narrows the list as you type.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'smooth-accordion'],
  files: [{ path: 'registry/blocks/faq-section.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['faq', 'accordion', 'questions', 'help', 'search', 'support'],
  about: {
    use: 'For the questions people really send you, in their words. With fewer than six, turn the search off. An answer everybody needs belongs in the page itself, not behind a question.',
    how: 'The answers open and close with the SmoothAccordion component, and every question is a level-three heading, so the outline of the page stays right. Search looks through questions, and through answers that are plain text. When nothing matches it says so. With reduced motion answers open at once.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'Reel Archive\'', description: 'Section eyebrow label.' },
    { name: 'heading', type: 'React.ReactNode', default: '\'Questions about visiting and licensing\'', description: 'Section headline.' },
    { name: 'items', type: 'FaqItem[]', description: 'Array of FAQ items.' },
    { name: 'searchable', type: 'boolean', default: 'true', description: 'Show a search input.' },
    { name: 'searchPlaceholder', type: 'string', default: '\'Search questions…\'', description: 'Placeholder for the search field.' },
    { name: 'emptyLabel', type: 'string', default: '\'No questions match your search.\'', description: 'Label for the no-results state.' },
  ],
  usage: `import { FaqSection } from '@/components/faq-section'

export function Example() {
  return (
    <FaqSection
      eyebrow="Before you visit"
      heading="Good to know"
      items={[
        { question: 'Can I bring my dog?', answer: 'Yes, on a lead, everywhere but the glasshouse.' },
        { question: 'Is there parking?', answer: 'Forty spaces, free, and a bus stop at the gate.' },
      ]}
    />
  )
}`,
}
