import { ConicBeam, type ConicBeamProps } from '@/components/ui/conic-beam'

export default function ConicBeamDemo(props: ConicBeamProps) {
  return (
    <ConicBeam {...props} className="grid h-full min-h-80 w-full place-items-center p-6">
      <div className="pointer-events-none text-center">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-6xl">Tonight, at eight</h2>
        <p className="mt-4 text-white/70">One piano, no microphone.</p>
      </div>
    </ConicBeam>
  )
}
