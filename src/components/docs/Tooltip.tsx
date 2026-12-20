const sides = {
  top: 'bottom-full left-1/2 mb-2 -translate-x-1/2 after:top-full after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2',
  // For a control at the right edge, so the label opens inwards.
  'top-end': 'bottom-full right-0 mb-2 after:top-full after:right-2.5 after:-translate-y-1/2',
  bottom: 'top-full left-1/2 mt-2 -translate-x-1/2 after:bottom-full after:left-1/2 after:-translate-x-1/2 after:translate-y-1/2',
  'bottom-start': 'top-full left-0 mt-2 after:bottom-full after:left-2.5 after:translate-y-1/2',
  'bottom-end': 'top-full right-0 mt-2 after:bottom-full after:right-2.5 after:translate-y-1/2',
  right: 'top-1/2 left-full ml-2 -translate-y-1/2 after:top-1/2 after:right-full after:translate-x-1/2 after:-translate-y-1/2',
  left: 'top-1/2 right-full mr-2 -translate-y-1/2 after:top-1/2 after:left-full after:-translate-x-1/2 after:-translate-y-1/2',
}

/**
 * A label shown on hover and keyboard focus. It is only for the eyes: the control keeps its own
 * accessible name, so the label is not read twice.
 */
export type TooltipSide = keyof typeof sides

/** `open` keeps the label up without a pointer, for saying what just happened. */
export function Tooltip({ label, side = 'top', open, children }: { label: React.ReactNode; side?: TooltipSide; open?: boolean; children: React.ReactNode }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="tooltip"
        aria-hidden="true"
        className={`pointer-events-none absolute z-50 scale-95 rounded-lg bg-fg px-2.5 py-1 text-xs font-medium whitespace-nowrap text-bg opacity-0 shadow-lg transition duration-150 after:absolute after:size-2 after:rotate-45 after:rounded-[2px] after:bg-fg group-hover/tip:scale-100 group-hover/tip:opacity-100 group-hover/tip:delay-200 group-has-[:focus-visible]/tip:scale-100 group-has-[:focus-visible]/tip:opacity-100 ${sides[side]} ${open ? 'scale-100! opacity-100!' : ''}`}
      >
        {label}
      </span>
    </span>
  )
}
