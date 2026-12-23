import { guideMetadata } from '@/lib/guide-metadata'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { readSource } from '@/lib/source'

export const metadata = guideMetadata('contributing')

export default async function Contributing() {
  return (
    <>
      <h1>Contributing</h1>
      <CodeBlock title="CONTRIBUTING.md" code={await readSource('CONTRIBUTING.md')} />
    </>
  )
}
