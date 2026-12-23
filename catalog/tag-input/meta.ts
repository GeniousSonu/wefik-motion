import type { ComponentMeta } from '../types'

export const tagInput: ComponentMeta = {
  name: 'tag-input',
  title: 'Tag Input',
  description: 'A text field that converts entries into pill tags on comma, Enter, or any configurable delimiter, with Backspace to remove the last tag.',
  category: 'inputs',
  addedIn: '0.4.0',
  tags: ['tags', 'chips', 'pills', 'multi-value', 'input', 'form'],
  about: {
    use: 'Use for free-form multi-value inputs: recipients, skill lists, search filters, topic selection. Pair `name` with a form to get `name[]` hidden inputs. For fixed option selection, consider a listbox or checkboxes instead.',
    how: 'Tags are stored as a string array. The inner `<input>` watches for delimiters on `onKeyDown` (Enter) and `onChange` (comma and others). Backspace on an empty field removes the last tag. Paste of a comma-separated string creates multiple tags at once. `max` enforces an upper bound. Hidden `<input type="hidden">` elements carry the values in form submissions.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/tag-input.tsx', type: 'registry:ui' }],
  props: [
    { name: 'value', type: 'string[]', description: 'Controlled tags array.' },
    { name: 'onChange', type: '(tags: string[]) => void', description: 'Called on every add/remove.' },
    { name: 'placeholder', type: 'string', default: "'Add tag…'", description: 'Input placeholder (shown when empty).' },
    { name: 'max', type: 'number', description: 'Maximum number of tags.' },
    { name: 'delimiters', type: 'string[]', default: "[',' , 'Enter']", description: 'Keys that confirm a tag.' },
    { name: 'disabled', type: 'boolean', description: 'Turns the field off.' },
    { name: 'name', type: 'string', description: 'Base name for hidden `name[]` inputs.' },
  ],
  controls: [
    { type: 'range', prop: 'max', label: 'Max tags', min: 1, max: 10, step: 1, default: 5 },
  ],
  usage: `'use client'
import { useState } from 'react'
import { TagInput } from '@/components/ui/tag-input'

export function Example() {
  const [tags, setTags] = useState<string[]>([])
  return <TagInput value={tags} onChange={setTags} placeholder="Add topic…" max={5} />
}`,
  related: ['float-label-input', 'number-stepper', 'segmented-control'],
}
