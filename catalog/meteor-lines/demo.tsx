import { MeteorLines, type MeteorLinesProps } from '@/components/ui/meteor-lines'

export default function MeteorLinesDemo(props: MeteorLinesProps) {
  return (
    <MeteorLines {...props} className="grid h-full min-h-80 w-full place-items-center p-6">
      <div className="pointer-events-none text-center">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Look up on the twelfth</h2>
        <p className="mt-3 opacity-75">The Perseids, away from the street lights.</p>
      </div>
    </MeteorLines>
  )
}
