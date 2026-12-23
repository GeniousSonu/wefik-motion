import Link from 'next/link'
import { guideMetadata } from '@/lib/guide-metadata'
import { siteUrl } from '@/lib/seo'
import { CodeBlock } from '@/components/docs/CodeBlock'

export const metadata = guideMetadata('getting-started')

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
      <CodeBlock title="Terminal" code={`npx shadcn@latest add ${siteUrl()}/r/magnetic-button.json`} />
      <h2>3. Use it</h2>
      <CodeBlock title="page.tsx" code={"import { MagneticButton } from '@/components/ui/magnetic-button'\n\nexport default function Page() {\n  return <MagneticButton>Get started</MagneticButton>\n}"} />
      <h2>Where to go next</h2>
      <ul>
        <li>
          <Link href="/components" className="text-fg underline underline-offset-4">Browse the components</Link>, and filter by what they are made with.
        </li>
        <li>
          <Link href="/wasp" className="text-fg underline underline-offset-4">Learn WASP</Link> to write motion of your own.
        </li>
        <li>
          <Link href="/landing-pages" className="text-fg underline underline-offset-4">Start from a finished page</Link> and swap in your own words.
        </li>
      </ul>
    </>
  )
}
