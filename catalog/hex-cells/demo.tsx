import { Hint } from '../hint'
import { HexCells, type HexCellsProps } from '@/components/ui/hex-cells'

export default function HexCellsDemo(props: HexCellsProps) {
  return (
    <HexCells {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-slate-950 dark:text-slate-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Honey from forty hives</h2>
        <p className="mt-3 opacity-75"><Hint mouse="Move the mouse over the comb." touch="Draw a finger across the comb." /></p>
      </div>
    </HexCells>
  )
}
