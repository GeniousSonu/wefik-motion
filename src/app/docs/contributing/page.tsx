import type { Metadata } from 'next'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { readSource } from '@/lib/source'

export const metadata: Metadata = { title: 'Contributing' }

export default async function Contributing() {
  return (
    <>
      <h1>Contributing</h1>
      <CodeBlock title="CONTRIBUTING.md" code={await readSource('CONTRIBUTING.md')} />
    </>
  )
}
