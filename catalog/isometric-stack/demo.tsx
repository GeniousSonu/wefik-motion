'use client'

import { IsometricStack, type IsometricStackProps } from '@/components/ui/isometric-stack'

const line = 'fill-none stroke-current opacity-60'
const layers = [
  { title: 'Shell', text: 'Three-layer fabric that keeps wind and rain off.', face: <svg viewBox="0 0 100 100" className={line}><path d="M20 80L80 20M20 60L60 20M20 40L40 20M40 80L80 40M60 80L80 60" /></svg> },
  { title: 'Fleece', text: 'Traps still air, which is what keeps you warm.', face: <svg viewBox="0 0 100 100" className={line}><path d="M15 30q7-10 14 0t14 0 14 0 14 0 14 0M15 50q7-10 14 0t14 0 14 0 14 0 14 0M15 70q7-10 14 0t14 0 14 0 14 0 14 0" /></svg> },
  { title: 'Shirt', text: 'Merino. Warm when wet, and slow to smell.', face: <svg viewBox="0 0 100 100" className={line}><path d="M25 15v70M42 15v70M58 15v70M75 15v70" /></svg> },
  { title: 'Mesh', text: 'Moves sweat away before it cools.', face: <svg viewBox="0 0 100 100" className={line}><circle cx="30" cy="30" r="6" /><circle cx="50" cy="30" r="6" /><circle cx="70" cy="30" r="6" /><circle cx="30" cy="50" r="6" /><circle cx="50" cy="50" r="6" /><circle cx="70" cy="50" r="6" /><circle cx="30" cy="70" r="6" /><circle cx="50" cy="70" r="6" /><circle cx="70" cy="70" r="6" /></svg> },
]

export default function IsometricStackDemo(props: IsometricStackProps) {
  return (
    <div className="grid size-full place-items-center p-2 text-neutral-950 dark:text-white">
      <IsometricStack {...props} defaultPicked={1} layers={layers} />
    </div>
  )
}
