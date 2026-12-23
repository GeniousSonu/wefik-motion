import { CircuitTraces, type CircuitTracesProps } from '@/components/ui/circuit-traces'

export default function CircuitTracesDemo(props: CircuitTracesProps) {
  return (
    <CircuitTraces {...props} className="grid h-full min-h-80 w-full place-items-center p-6">
      <div className="pointer-events-none text-center">
        <h2 className="text-4xl leading-tight font-bold text-balance sm:text-5xl">Boards made in Leith</h2>
        <p className="mt-3 opacity-75">Ten or ten thousand, in nine days.</p>
      </div>
    </CircuitTraces>
  )
}
