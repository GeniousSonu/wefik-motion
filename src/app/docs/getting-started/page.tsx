import type { Metadata } from 'next'
import { CodeBlock } from '@/components/docs/CodeBlock'

export const metadata: Metadata = { title: 'Getting started' }

export default function GettingStarted() {
  return (
    <>
      <h1>Getting started</h1>
      <p>You need a React app with TypeScript and Tailwind CSS 4. Next.js and Vite are both tested.</p>
      <h2>1. Set up shadcn</h2>
      <p>This creates components.json, which tells the installer where files go. Skip it if your project already has one.</p>
      <CodeBlock title="Terminal" code="npx shadcn@latest init" />
      <h2>2. Add a component</h2>
      <p>Open any component page and copy its install command. Only that component and what it needs are added.</p>
    </>
  )
}
