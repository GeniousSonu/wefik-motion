'use client'

import { MorphMenu, type MorphMenuProps } from '@/components/ui/morph-menu'

const items = [
  {
    label: 'Product',
    links: [
      { label: 'Components', description: 'Copy one at a time', href: '#components' },
      { label: 'Backgrounds', description: 'Shaders and canvases', href: '#backgrounds' },
      { label: 'Line drawings', description: 'Figures that answer', href: '#lines' },
    ],
  },
  {
    label: 'Docs',
    links: [
      { label: 'Install', description: 'Next.js or Vite', href: '#install' },
      { label: 'Theming', href: '#theming' },
    ],
  },
  {
    label: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Changelog', href: '#changelog' },
      { label: 'Contact', href: '#contact' },
      { label: 'Careers', href: '#careers' },
    ],
  },
]

export default function MorphMenuDemo(props: Omit<MorphMenuProps, 'items'>) {
  return (
    <div className="h-80 w-full max-w-md pt-2">
      <MorphMenu {...props} items={items} />
    </div>
  )
}
