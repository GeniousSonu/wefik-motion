import { BubbleRise, type BubbleRiseProps } from '@/components/ui/bubble-rise'

export default function BubbleRiseDemo(props: BubbleRiseProps) {
  return (
    <BubbleRise {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-sky-950 dark:text-sky-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Spring water, bottled cold</h2>
        <p className="mt-3 opacity-75">From a hill you can walk up.</p>
      </div>
    </BubbleRise>
  )
}
