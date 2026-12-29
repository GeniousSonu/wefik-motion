import { animate, type Playable } from '@/lib/wefik/wasp'
import { motion, type MotionName } from '@/lib/wefik/wasp-motion'
import { inView } from '@/lib/wefik/wasp-scroll'
import type { Setup } from './Later'
import { watchMoving } from './moving'

/** Ten ways of covering the same distance. The curve beside each lane is uncovered as its runner goes. */
export const setup: Setup = (root) => {
  const lanes = [...root.querySelectorAll<HTMLElement>('[data-lane]')].map((lane) => ({
    lane,
    name: lane.dataset.lane as MotionName,
    runner: lane.querySelector<HTMLElement>('[data-runner]')!,
    curve: lane.querySelector<SVGElement>('[data-curve]')!,
  }))
  const watch = watchMoving(lanes.map(({ runner }) => runner))
  const running = new Map<string, Playable[]>()

  const run = ({ name, runner, curve }: (typeof lanes)[number]) => {
    running.get(name)?.forEach((each) => each.stop())
    const { duration } = motion[name]
    running.set(name, [animate(runner, { x: ['0%', '100%'] }, motion[name]), animate(curve, { clipPath: ['inset(-40% 100% -40% 0%)', 'inset(-40% 0% -40% 0%)'] }, { duration, ease: 'linear' })])
    watch.wake()
  }
  const all = () => lanes.forEach(run)
  const press = (event: Event) => {
    const button = (event.target as Element).closest('button')
    if (button?.hasAttribute('data-race')) all()
    const lane = button?.hasAttribute('data-run') && lanes.find((each) => each.lane.contains(button))
    if (lane) run(lane)
  }
  root.addEventListener('click', press)
  inView(root.querySelector('ol'), all, { amount: 0.4 })
  return () => {
    root.removeEventListener('click', press)
    running.forEach((each) => each.forEach((motion) => motion.revert()))
    watch.sleep()
  }
}
