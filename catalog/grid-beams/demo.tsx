import { GridBeams, type GridBeamsProps } from '@/components/ui/grid-beams'

export default function GridBeamsDemo(props: GridBeamsProps) {
  return (
    <GridBeams {...props} className="grid h-full min-h-80 w-full place-items-center p-6 bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Every stop, on time</h2>
        <p className="mt-3 opacity-75">Live departures from eleven stations.</p>
      </div>
    </GridBeams>
  )
}
