import { cn } from '@/lib/utils'

const CSS = `
.wefik-psteps { display: flex; align-items: flex-start; width: 100%; }
.wefik-psteps[data-orientation="vertical"] { flex-direction: column; align-items: flex-start; }
.wefik-pstep { display: flex; flex-direction: column; align-items: center; flex: 1; min-width: 0; }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep { flex-direction: row; align-items: flex-start; flex: none; width: 100%; }
/* horizontal: top row is circle centered with half-lines on each side */
.wefik-pstep-top { display: flex; align-items: center; width: 100%; }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-top { flex-direction: column; align-items: center; width: auto; }
.wefik-pstep-circle {
  flex: none; width: 2rem; height: 2rem; border-radius: 50%; display: flex; align-items: center; justify-content: center;
  font-size: 0.8125rem; font-weight: 600; border: 2px solid #e5e7eb; background: #fff; color: #52525b;
  transition: background-color 0.3s, border-color 0.3s, color 0.3s;
  position: relative; z-index: 1;
}
.dark .wefik-pstep-circle { background: #111; border-color: #3f3f46; color: #a1a1aa; }
.wefik-pstep[data-state="complete"] .wefik-pstep-circle { background: #111; border-color: #111; color: #fff; }
.dark .wefik-pstep[data-state="complete"] .wefik-pstep-circle { background: #f5f5f5; border-color: #f5f5f5; color: #111; }
.wefik-pstep[data-state="current"] .wefik-pstep-circle { border-color: #111; color: #111; }
.dark .wefik-pstep[data-state="current"] .wefik-pstep-circle { border-color: #f5f5f5; color: #f5f5f5; }
.wefik-pstep-line {
  flex: 1; height: 2px; background: #e5e7eb; position: relative; overflow: hidden; border-radius: 1px;
}
.dark .wefik-pstep-line { background: #3f3f46; }
/* first step has no left half-line, last step has no right half-line */
.wefik-pstep-line[data-side="left"] { margin-right: 0; }
.wefik-pstep-line[data-side="right"] { margin-left: 0; }
.wefik-pstep-line[data-hidden="true"] { visibility: hidden; }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-line {
  flex: none; width: 2px; height: 2rem; margin: 0.25rem 0; align-self: center;
}
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-line[data-side="left"],
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-line[data-hidden="true"] { display: none; }
.wefik-pstep-note { display: block; margin-top: 0.125rem; font-weight: 400; white-space: normal; }
.wefik-pstep-fill {
  position: absolute; inset: 0; background: #111; transform: scaleX(0); transform-origin: left;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.dark .wefik-pstep-fill { background: #f5f5f5; }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-fill {
  transform: scaleY(0); transform-origin: top;
  transition: transform 0.5s cubic-bezier(0.22, 1, 0.36, 1);
}
.wefik-pstep-line[data-filled="true"] .wefik-pstep-fill { transform: scaleX(1); }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-line[data-filled="true"] .wefik-pstep-fill { transform: scaleY(1); }
.wefik-pstep-label {
  margin-top: 0.5rem; font-size: 0.75rem; font-weight: 500; color: #52525b; text-align: center;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; max-width: 6rem;
}
.dark .wefik-pstep-label { color: #a1a1aa; }
.wefik-pstep[data-state="current"] .wefik-pstep-label { color: #111; font-weight: 600; }
.dark .wefik-pstep[data-state="current"] .wefik-pstep-label { color: #f5f5f5; }
.wefik-pstep[data-state="complete"] .wefik-pstep-label { color: #374151; }
.dark .wefik-pstep[data-state="complete"] .wefik-pstep-label { color: #d4d4d8; }
.wefik-psteps[data-orientation="vertical"] .wefik-pstep-label { margin-top: 0; margin-left: 0.75rem; padding-top: 0.4rem; text-align: left; max-width: none; }
/* On narrow screens show only current step label */
@media (max-width: 400px) {
  .wefik-psteps[data-orientation="horizontal"] .wefik-pstep:not([data-state="current"]) .wefik-pstep-label { display: none; }
}
.wefik-pstep-tick { display: none; }
.wefik-pstep[data-state="complete"] .wefik-pstep-tick { display: block; }
.wefik-pstep[data-state="complete"] .wefik-pstep-num { display: none; }
@media (prefers-reduced-motion: reduce) {
  .wefik-pstep-circle, .wefik-pstep-fill { transition: none; }
}
`

export interface Step {
  label: string
  /** A second line, shown when the steps run downwards. */
  description?: string
}

export type ProgressStepsProps = {
  steps: Step[]
  /** Zero-based index of the current step. */
  current: number
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

export function ProgressSteps({ steps, current, orientation = 'horizontal', className }: ProgressStepsProps) {
  const getState = (i: number) =>
    i < current ? 'complete' : i === current ? 'current' : 'upcoming'

  return (
    <nav aria-label="Progress" data-slot="progress-steps">
      <style href="wefik-progress-steps" precedence="default">{CSS}</style>
      <ol className={cn('wefik-psteps', className)} data-orientation={orientation}>
        {steps.map((step, i) => {
          const state = getState(i)
          const isLast = i === steps.length - 1

          return (
            <li
              key={i}
              className="wefik-pstep"
              data-state={state}
              aria-current={state === 'current' ? 'step' : undefined}
            >
              <div className="wefik-pstep-top">
                {/* left half-line: hidden for first step */}
                <div
                  className="wefik-pstep-line"
                  data-side="left"
                  data-hidden={i === 0 ? 'true' : undefined}
                  data-filled={getState(i - 1) === 'complete' ? 'true' : undefined}
                >
                  <div className="wefik-pstep-fill" />
                </div>
                <div className="wefik-pstep-circle" aria-hidden="true">
                  <span className="wefik-pstep-num">{i + 1}</span>
                  <svg className="wefik-pstep-tick" width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="2.5,7 5.5,10 11.5,4" />
                  </svg>
                </div>
                {/* right half-line: hidden for last step */}
                <div
                  className="wefik-pstep-line"
                  data-side="right"
                  data-hidden={isLast ? 'true' : undefined}
                  data-filled={state === 'complete' ? 'true' : undefined}
                >
                  <div className="wefik-pstep-fill" />
                </div>
              </div>
              <span className="wefik-pstep-label">
                {step.label}
                {step.description && orientation === 'vertical' && <span className="wefik-pstep-note">{step.description}</span>}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
