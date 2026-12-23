import type { ComponentMeta } from '../types'

export const toastStack: ComponentMeta = {
  name: 'toast-stack',
  title: 'Toast Stack',
  description: 'A toaster with stacked notification cards, timers that pause on hover or focus, swipe to dismiss, and a live region.',
  category: 'micro',
  addedIn: '0.4.0',
  tags: ['toast', 'notification', 'snackbar', 'alert', 'live region', 'dismiss', 'timer'],
  about: {
    use: 'Use for lightweight feedback on user actions: file saved, link copied, form submitted. Use error toasts for recoverable failures. Avoid using toasts for content that requires a decision ; use a modal instead. Stack no more than four or five at a time.',
    how: 'A React context provider renders a fixed region at the bottom-right corner and manages a list of items. Each toast slides in with a CSS transform, starts a timer (which pauses on pointer-enter and focus), and slides out when dismissed or expired. A hidden `role="region"` with `aria-live="polite"` announces new toasts to screen readers. Swipe right on touch to dismiss early.',
  },
  dependencies: [],
  registryDependencies: ['utils'],
  files: [{ path: 'registry/ui/toast-stack.tsx', type: 'registry:ui' }],
  props: [
    { name: 'children', type: 'React.ReactNode', description: 'App content ; wrap the layout with ToastProvider.' },
    { name: 'max', type: 'number', default: '5', description: 'Maximum toasts visible at once.' },
  ],
  controls: [
    { type: 'select', prop: 'kind', label: 'Kind', options: ['default', 'success', 'error', 'warning', 'info'], default: 'success', demoOnly: true },
    { type: 'range', prop: 'duration', label: 'Duration (ms)', min: 0, max: 8000, step: 500, default: 4000, demoOnly: true },
  ],
  snippet: {
    children: `Add a toast provider around your app:
<ToastProvider>
  {children}
</ToastProvider>`,
  },
  usage: `'use client'
import { ToastProvider, useToast } from '@/components/ui/toast-stack'

function Inner() {
  const { add } = useToast()
  return (
    <button onClick={() => add({ title: 'Saved', description: 'Your changes have been saved.', kind: 'success' })}>
      Save
    </button>
  )
}

export function Example() {
  return (
    <ToastProvider>
      <Inner />
    </ToastProvider>
  )
}`,
  related: ['spring-tooltip', 'smooth-accordion', 'confetti-tick'],
}
