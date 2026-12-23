import { WaveLayers, type WaveLayersProps } from '@/components/ui/wave-layers'

export default function WaveLayersDemo(props: WaveLayersProps) {
  return (
    <WaveLayers {...props} className="grid h-full min-h-80 w-full content-start justify-items-center px-6 pt-[12%]">
      <div className="pointer-events-none text-center text-sky-950 dark:text-sky-50">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Swim before breakfast</h2>
        <p className="mt-3 opacity-75">High water today at 6:42.</p>
      </div>
    </WaveLayers>
  )
}
