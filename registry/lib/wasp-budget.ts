/**
 * WASP Budget: motion that protects the page. When frames come late, animations marked `decorative` make way:
 * loops are first drawn half as often, then rest where they are, and come back smoothly once there is time again.
 * A decorative animation with an end goes straight to it, so nothing is left half visible. Everything else plays on.
 *
 * It looks at when frames arrive and cannot see why one is late, so it helps as far as your decorative motion costs time.
 * Only motion on WASP's own frame loop takes part: not CSS animations, and not animateNative.
 */
import { hooks, onRevert } from '@/lib/wefik/wasp'

/** `full`: everything moves. `half`: decorative loops are drawn every other frame. `rest`: they hold still. */
export type BudgetLevel = 'full' | 'half' | 'rest'

export interface BudgetOptions {
  /** Frames a second to protect. Below this, decorative motion makes way. */
  fps?: number
  /** Runs when the level changes, for example to pause a video or a CSS animation too. */
  onChange?: (level: BudgetLevel) => void
}

export interface Budget {
  /** What decorative motion may do at this moment. */
  readonly level: BudgetLevel
  /** Ends it. Decorative motion plays as usual again. */
  stop: () => void
}

/** Starts watching. Call it once for the whole page; a second call takes over from the first. */
export function budget({ fps = 50, onChange }: BudgetOptions = {}): Budget {
  // A little room, or a screen that shows exactly this many frames would seem late half the time.
  const late = 1100 / fps
  let level: BudgetLevel = 'full'
  let before = -Infinity
  /** How much of the last moment was spent on late frames, from 0 to 1. */
  let strain = 0
  /** Seconds at this level. */
  let since = 0
  /** Seconds of calm to wait for before motion may come back. */
  let patience = 1
  let climbed = false
  /** How fast decorative time runs: it slows to a stop and speeds up again, so nothing jerks. */
  let flow = 1
  /** Seconds not drawn yet at half rate. */
  let owed = 0

  const change = (to: BudgetLevel, up: boolean) => {
    level = to
    climbed = up
    since = 0
    onChange?.(to)
  }

  const judge = (now: number) => {
    const gap = now - before
    before = now
    // Nothing was moving, or nobody was looking.
    if (gap > 1000) {
      strain = owed = 0
      flow = patience = 1
      if (level !== 'full') change('full', false)
      return 1
    }
    const seconds = Math.min(gap / 1000, 0.1)
    strain += (Number(gap > late) - strain) * (1 - Math.exp(-4 * seconds))
    since += seconds
    if (strain > 0.5 && level !== 'rest' && since > 0.3) {
      // It came back too early, so wait twice as long before the next try.
      if (climbed && since < 3) patience = Math.min(patience * 2, 8)
      change(level === 'full' ? 'half' : 'rest', false)
    } else if (strain < 0.1 && level !== 'full' && since > patience) change(level === 'rest' ? 'half' : 'full', true)
    if (level === 'full' && since > 10) patience = 1

    flow = level === 'rest' ? Math.max(flow - seconds / 0.3, 0) : Math.min(flow + seconds / 0.6, 1)
    if (level === 'full' || !flow || !seconds) {
      owed = 0
      return flow
    }
    if (!owed) {
      owed = seconds
      return -1
    }
    const share = (flow * (owed + seconds)) / seconds
    owed = 0
    return share
  }
  hooks.share = judge
  const release = () => {
    // A newer budget is left alone.
    if (hooks.share === judge) hooks.share = () => 1
  }
  onRevert(release)
  return {
    get level() {
      return level
    },
    stop: release,
  }
}
