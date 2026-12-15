import type { Metadata } from 'next'
import { CodeBlock } from '@/components/docs/CodeBlock'

export const metadata: Metadata = { title: 'Customization' }

export default function Customization() {
  return (
    <>
      <h1>Customization</h1>
      <p>The code is copied into your project, so you can change anything. Most changes do not need that.</p>
      <h2>Classes</h2>
      <p>Every component takes className. Later Tailwind classes override the defaults.</p>
      <CodeBlock title="Example.tsx" code={'<MagneticButton className="w-full bg-white text-black">Continue</MagneticButton>'} />
      <h2>Props</h2>
      <p>Try values in a component&apos;s playground, then use Copy configuration.</p>
      <h2>Motion preferences</h2>
      <p>People who ask their system for reduced motion get still, fully readable versions. No setting is needed.</p>
    </>
  )
}
