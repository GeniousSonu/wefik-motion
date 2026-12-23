import type { BlockMeta } from '../types'

export const heroCentered: BlockMeta = {
  name: 'hero-centered',
  title: 'Hero Centered',
  description: 'A centred first screen with a headline that comes into focus, a landscape behind it and an email form that checks what is typed.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe', 'blur-text'],
  files: [{ path: 'registry/blocks/hero-centered.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['hero', 'email capture', 'waitlist', 'centered hero', 'dot grid', 'newsletter signup'],
  about: {
    use: 'For a launch, a waiting list or a newsletter: one sentence, one field, one button. Pass onSubmit to send the address wherever you keep it. Keep the headline under twelve words so it fits on two lines on a laptop and three on a phone.',
    how: 'The headline is the BlurText component, word by word. The address is checked when the field is left and again on sending, and mistakes are said in text that screen readers announce. While your onSubmit is pending the button is off. When it resolves, the form gives way to a thank-you line; when it rejects, the form stays, with what was typed, and says so.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'Seed swap open every spring\'', description: 'Short label above the headline.' },
    { name: 'heading', type: 'string', default: '\'Saving rare seeds, one harvest at a time.\'', description: 'The main headline as a plain string (animated word by word).' },
    { name: 'body', type: 'string', default: '\'Common Ground Seed Library collects, dries and catalogues heritage varieties that supermarkets have forgotten. Join us to borrow seeds, grow them on, and return a portion of your harvest.\'', description: 'Supporting paragraph below the headline.' },
    { name: 'emailPlaceholder', type: 'string', default: '\'your@email.com\'', description: 'Placeholder text for the email field.' },
    { name: 'ctaLabel', type: 'string', default: '\'Join the library\'', description: 'CTA label.' },
    { name: 'submittingLabel', type: 'string', default: '\'Sending…\'', description: 'Label shown while submitting.' },
    { name: 'onSubmit', type: '(email: string) => Promise<string | void>', description: 'Called when the form is submitted with a valid email. Return a promise; its text, if any, is shown as the thank-you line, and a rejection shows an error.' },
    { name: 'note', type: 'string', default: '\'Members pay what they can. No junk mail.\'', description: 'Small note below the form.' },
  ],
  usage: `'use client'

import { HeroCentered } from '@/components/hero-centered'

export function Example() {
  return (
    <HeroCentered
      eyebrow="Opening in May"
      heading="A reading room with no signal."
      body="Forty chairs, nine thousand books and a door that keeps the phones out."
      ctaLabel="Tell me when"
      onSubmit={async (email) => {
        const answer = await fetch('/api/waitlist', { method: 'POST', body: JSON.stringify({ email }) })
        if (!answer.ok) throw new Error('Not saved')
      }}
    />
  )
}`,
}
