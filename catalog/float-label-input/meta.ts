import type { ComponentMeta } from '../types'

export const floatLabelInput: ComponentMeta = {
  name: 'float-label-input',
  title: 'Float Label Input',
  description: 'A text input where the label floats up and shrinks when the field has focus or a value, using pure CSS.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['input', 'form', 'float label', 'material', 'label', 'text field'],
  about: {
    use: 'For short forms where space is tight and every field has a plain, short label. The label moves up as soon as the field is in use, so it never disappears as a placeholder would. In long or unusual forms keep labels above the fields: they are easier to scan.',
    how: 'The label sits over the field and CSS moves it up when the field has focus or holds text, which it knows from the placeholder being out of view. No script follows what is typed. It is a real label, tied to its field, and an error text is linked to the field for screen readers. Set multiline for a textarea.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/float-label-input.tsx', type: 'registry:ui' }],
  props: [
    { name: 'label', type: 'string', description: 'The floating label text.' },
    { name: 'error', type: 'string', description: 'Validation error message.' },
    { name: 'multiline', type: 'true', description: 'Renders a textarea instead of an input.' },
  ],
  controls: [
    { type: 'text', prop: 'error', label: 'Error message', default: '' },
  ],
  usage: `'use client'
import { FloatLabelInput } from '@/components/ui/float-label-input'

export function Example() {
  return (
    <form className="space-y-4">
      <FloatLabelInput label="Email address" type="email" name="email" />
      <FloatLabelInput label="Message" multiline name="message" rows={4} />
    </form>
  )
}`,
  related: ['otp-input', 'tag-input', 'expanding-textarea'],
}
