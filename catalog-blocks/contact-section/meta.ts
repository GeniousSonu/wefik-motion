import type { BlockMeta } from '../types'

export const contactSection: BlockMeta = {
  name: 'contact-section',
  title: 'Contact Section',
  description: 'A contact form beside your details, with checks that speak up only after a field has been left.',
  dependencies: [],
  registryDependencies: ['utils', 'use-motion-safe'],
  files: [{ path: 'registry/blocks/contact-section.tsx', type: 'registry:component' }],
  addedIn: '0.4.0',
  tags: ['contact', 'form', 'email', 'get in touch', 'validation', 'sending state'],
  about: {
    use: 'For a contact page or the foot of a small site. Pass onSubmit to deliver the message. Without it the form only pretends to send, which is right for a preview and wrong for a live page.',
    how: 'Each field is checked when it is left, never while somebody is still typing, and all are checked on sending. The button is off while your onSubmit is pending, so a double click cannot send twice. When it resolves the form gives way to your message; when it rejects the form stays as it was, with an error.',
  },
  props: [
    { name: 'eyebrow', type: 'string', default: '\'The Dye Works Gallery\'', description: 'Section eyebrow.' },
    { name: 'heading', type: 'React.ReactNode', default: '\'Get in touch\'', description: 'Section headline.' },
    { name: 'intro', type: 'React.ReactNode', default: '\'For exhibition proposals, school visits, accessibility requests or general questions, write to us below. We aim to reply within two working days.\'', description: 'Text to the left of the form.' },
    { name: 'details', type: '{ label: string; value: string; href?: string }[]', description: 'Contact details shown below the intro.' },
    { name: 'submitLabel', type: 'string', default: '\'Send message\'', description: 'Submit button label.' },
    { name: 'sendingLabel', type: 'string', default: '\'Sending…\'', description: 'Label while sending.' },
    { name: 'onSubmit', type: '(data: { name: string; email: string; message: string }) => Promise<void>', description: 'Called with form data. The returned promise resolves when the message is sent.' },
    { name: 'successMessage', type: 'React.ReactNode', default: '\'Your message has been sent. We will get back to you shortly.\'', description: 'Success message after sending.' },
  ],
  usage: `'use client'

import { ContactSection } from '@/components/contact-section'

export function Example() {
  return (
    <ContactSection
      eyebrow="The workshop"
      heading="Ask us anything"
      details={[{ label: 'Email', value: 'hello@example.com', href: 'mailto:hello@example.com' }]}
      onSubmit={async (message) => {
        const answer = await fetch('/api/contact', { method: 'POST', body: JSON.stringify(message) })
        if (!answer.ok) throw new Error('Not sent')
      }}
    />
  )
}`,
}
