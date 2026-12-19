'use client'

import { LineIndex, type LineIndexProps } from '@/components/ui/line-index'

const items = ['Guides', 'API', 'Recipes', 'Themes', 'News'].map((label) => ({ label, href: `#${label.toLowerCase()}` }))

export default function LineIndexDemo(props: Omit<LineIndexProps, 'items'>) {
  return <LineIndex {...props} items={items} className="max-w-md" />
}
