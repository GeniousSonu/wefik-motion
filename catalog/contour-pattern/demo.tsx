import { ContourPattern, type ContourPatternProps } from '@/components/ui/contour-pattern'

export default function ContourPatternDemo(props: ContourPatternProps) {
  return (
    <ContourPattern {...props} className="grid h-full min-h-80 w-full place-items-center p-6 text-neutral-950 dark:text-neutral-50">
      <div className="pointer-events-none text-center select-none">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Wrapping paper, by the metre</h2>
        <p className="mt-3 opacity-75">Six patterns, any size.</p>
      </div>
    </ContourPattern>
  )
}
