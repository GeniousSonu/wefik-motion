import { BlueprintGrid, type BlueprintGridProps } from '@/components/ui/blueprint-grid'

export default function BlueprintGridDemo(props: BlueprintGridProps) {
  return (
    <BlueprintGrid {...props} className="grid h-full min-h-80 w-full place-items-center p-6">
      <div className="pointer-events-none text-center">
        <p className="font-mono text-sm opacity-70">Sheet 04, scale 1:20</p>
        <h2 className="mt-3 text-4xl leading-tight font-bold text-balance sm:text-5xl">A boathouse for two</h2>
      </div>
    </BlueprintGrid>
  )
}
