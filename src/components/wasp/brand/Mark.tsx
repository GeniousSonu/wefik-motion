import { useId } from 'react'
import { mark, mini } from './paths'

/** The same colours for both sides. The right side is a reflection, so its gradient runs the other way round. */
function Gradients({ id }: { id: string }) {
  const stops = (edge: string) => [1, 2, 3].map((each, index) => <stop key={each} offset={index / 2} style={{ stopColor: `var(--wasp-${edge}${each})` }} />)
  return (
    <defs>
      {['lit', 'fold'].flatMap((edge) => [
        <linearGradient key={edge} id={`${id}${edge}-l`} gradientUnits="userSpaceOnUse" x1="0" y1="40" x2="256" y2="190">
          {stops(edge)}
        </linearGradient>,
        <linearGradient key={`${edge}-r`} id={`${id}${edge}-r`} gradientUnits="userSpaceOnUse" x1="256" y1="40" x2="0" y2="190">
          {stops(edge)}
        </linearGradient>,
      ])}
    </defs>
  )
}

const mirror = 'matrix(-1 0 0 1 256 0)'

/** The whole mark, for 48 pixels and up. Its parts are named, so an animation can take hold of them. */
export function WaspMark({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden="true" viewBox="0 0 256 256" className={`wasp-mark ${className ?? ''}`}>
      <Gradients id={id} />
      {(['l', 'r'] as const).map((side) => (
        <g key={side} data-side={side} transform={side === 'r' ? mirror : undefined}>
          {mark.beats.map(([opacity, d]) => (
            <path key={d} data-beat d={d} opacity={opacity} fill={`url(#${id}lit-${side})`} />
          ))}
          <g data-blade>
            <path d={mark.blade[0]} fill={`url(#${id}lit-${side})`} />
            <path d={mark.blade[1]} fill={`url(#${id}fold-${side})`} />
          </g>
        </g>
      ))}
      <path d={mark.peak[0]} fill={`url(#${id}lit-l)`} />
      <path d={mark.peak[1]} fill={`url(#${id}fold-l)`} />
      <g data-head>
        {[undefined, mirror].map((transform) => (
          <g key={transform ?? 'as drawn'} transform={transform}>
            <path d={mark.head} fill="var(--wasp-ink)" opacity={transform && 0.7} />
            <path d={mark.antenna} fill="var(--wasp-ink)" />
            <path d={mark.eye} fill="var(--wasp-eye)" />
          </g>
        ))}
      </g>
      {mark.bands.map((d) => (
        <g key={d} data-band fill="var(--wasp-ink)">
          <path d={d} />
          <path d={d} transform={mirror} opacity="0.7" />
        </g>
      ))}
    </svg>
  )
}

/** The cut for small sizes. */
export function WaspMini({ className }: { className?: string }) {
  const id = useId()
  return (
    <svg aria-hidden="true" viewBox="0 0 256 256" className={`wasp-mark ${className ?? ''}`}>
      <Gradients id={id} />
      <path d={mini.light} fill={`url(#${id}lit-l)`} />
      <path d={mini.dark} fill={`url(#${id}fold-l)`} />
      <path d={mini.head + mini.body} fill="var(--wasp-ink)" />
    </svg>
  )
}
