import Link from 'next/link'
import { guideMetadata } from '@/lib/guide-metadata'
import { CodeBlock } from '@/components/docs/CodeBlock'

export const metadata = guideMetadata('customization')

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
      <h2>Speed and easing</h2>
      <p>
        Components that move with <Link href="/wasp" className="text-fg underline underline-offset-4">WASP</Link> take a duration and an ease. An ease is a name, four numbers or a spring. Shape one in the{' '}
        <Link href="/tools/easing-editor" className="text-fg underline underline-offset-4">easing editor</Link> and paste it in.
      </p>
      <CodeBlock title="Example.tsx" code={"animate('.card', { y: [40, 0] }, { duration: 0.6, ease: [0.16, 1, 0.3, 1] })"} />
      <h2>Colours</h2>
      <p>Colour props take any CSS colour unless a component says hex. Dark mode follows a dark class on a parent, which is what shadcn and next-themes set.</p>
      <h2>Motion preferences</h2>
      <p>People who ask their system for reduced motion get still, fully readable versions. No setting is needed.</p>
    </>
  )
}
