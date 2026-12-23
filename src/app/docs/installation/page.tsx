import { guideMetadata } from '@/lib/guide-metadata'
import { CodeBlock } from '@/components/docs/CodeBlock'
import { resolveBaseUrl } from '../../../../scripts/to-registry'

export const metadata = guideMetadata('installation')

export default function Installation() {
  const base = resolveBaseUrl(process.env)
  return (
    <>
      <h1>Installation</h1>
      <h2>By address</h2>
      <CodeBlock title="Terminal" code={`npx shadcn@latest add ${base}/r/magnetic-button.json`} />
      <h2>By short name</h2>
      <p>Add the namespace to components.json once:</p>
      <CodeBlock title="components.json" code={JSON.stringify({ registries: { '@wefik-motion': `${base}/r/{name}.json` } }, null, 2)} />
      <p>Then install by name:</p>
      <CodeBlock title="Terminal" code="npx shadcn@latest add @wefik-motion/magnetic-button" />
      <h2>By hand</h2>
      <p>Every component page lists its packages and files under Manual installation.</p>
    </>
  )
}
