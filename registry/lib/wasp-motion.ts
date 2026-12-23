/**
 * WEFIK signature motion: ten ways of moving, each an ease and a length that belong together.
 *
 *     animate('.card', { y: [40, 0] }, motion.glide)
 *     animate('.card', { y: [40, 0] }, { ...motion.glide, duration: 1.2 })
 */
import { cubicBezier, spring, type EaseFn } from '@/lib/wefik/wasp'

export interface Motion {
  /** How it speeds up and slows down. */
  ease: EaseFn
  /** Seconds. */
  duration: number
}

/** Leaves gently, covers most of the way at an even pace, and slows for the last third. */
const fluid = cubicBezier(0.35, 0.05, 0.15, 1)

/** Two curves end to end: `share` of the time is spent getting to `value`. */
const joined = (first: EaseFn, second: EaseFn, share: number, value: number): EaseFn => (t) => (t < share ? first(t / share) * value : value + second((t - share) / (1 - share)) * (1 - value))

const settled = (ease: EaseFn): Motion => ({ ease, duration: Math.round(ease.duration! * 100) / 100 })

export const motion = {
  /** Smooth and natural. The one to use when nothing else is asked for. */
  fluid: { ease: fluid, duration: 0.6 },
  /** Off quickly, then a long controlled slowing down. For things that travel far. */
  glide: { ease: cubicBezier(0.16, 1, 0.3, 1), duration: 0.9 },
  /** There at once, with no settling to wait for. For menus and toggles. */
  snap: { ease: cubicBezier(0.2, 0.9, 0.1, 1), duration: 0.2 },
  /** A real spring that passes its mark by a hair. */
  spring: settled(spring({ stiffness: 210, damping: 22 })),
  /** A looser spring that swings two or three times, never wildly. */
  elastic: settled(spring({ stiffness: 260, damping: 11 })),
  /** Slow to leave, slow to arrive, with its weight in the middle. For whole scenes. */
  cinematic: { ease: cubicBezier(0.76, 0, 0.18, 1), duration: 1.2 },
  /** Shoots a little past and drops back. For small rewards. */
  pop: { ease: cubicBezier(0.3, 1.75, 0.5, 1), duration: 0.32 },
  /** Holds for a breath, then opens. For masks and text. */
  reveal: { ease: cubicBezier(0.62, 0.02, 0.08, 1), duration: 0.85 },
  /** Never quite stops between one state and the next: it is still moving at both ends. */
  flow: { ease: cubicBezier(0.4, 0.25, 0.6, 0.75), duration: 0.7 },
  /** Speeds up and slows down by equal amounts, and spends half the time in the middle at a constant pace. */
  precision: { ease: joined(cubicBezier(0.33, 0, 0.67, 0.33), joined((t) => t, cubicBezier(0.33, 0.67, 0.67, 1), 2 / 3, 0.8), 0.25, 1 / 6), duration: 0.4 },
} satisfies Record<string, Motion>

export type MotionName = keyof typeof motion

/** Lengths to start from, in seconds, for each kind of movement: shortest and longest that still feel right. */
export const durations = {
  micro: [0.12, 0.18],
  button: [0.14, 0.22],
  small: [0.18, 0.28],
  reveal: [0.4, 0.7],
  section: [0.5, 0.9],
  cinematic: [0.8, 1.3],
} as const
