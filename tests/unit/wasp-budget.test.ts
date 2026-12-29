import { animate, configure, onFrame, scope, timeline } from '@/lib/wefik/wasp'
import { budget, type BudgetLevel } from '@/lib/wefik/wasp-budget'
import { mockMedia } from '../helpers/match-media'
import { mockRaf } from '../helpers/raf'

let now = 1000
let raf: ReturnType<typeof mockRaf>
/** Runs frames of `ms` each until `seconds` have passed. */
const pass = (seconds: number, ms = 16) => {
  for (let i = 0; i < Math.round((seconds * 1000) / ms); i++) raf.frame((now += ms))
}
const spin = (options = {}) => {
  const thing = { turn: 0 }
  animate(thing, { turn: 1000 }, { duration: 1000, ease: 'linear', repeat: Infinity, ...options })
  return thing
}

let made: ReturnType<typeof scope>
const during = (work: () => void) => (made = scope(() => {})).run(work)
beforeEach(() => {
  mockMedia({})
  raf = mockRaf()
  now += 5000
})
afterEach(() => {
  made.revert()
  configure({ motion: 'auto', speed: 1 })
})

test('without a budget, decorative motion is like any other', () => {
  during(() => {
    const plain = spin()
    const extra = spin({ decorative: true })
    pass(1, 40)
    expect(extra.turn).toBeCloseTo(plain.turn, 5)
  })
})

test('late frames rest decorative loops, and nothing else', () => {
  during(() => {
    const levels: BudgetLevel[] = []
    const guard = budget({ onChange: (level) => levels.push(level) })
    const plain = spin()
    const extra = spin({ decorative: true })
    pass(1)
    expect(guard.level).toBe('full')
    expect(extra.turn).toBeCloseTo(plain.turn, 5)
    pass(2, 40)
    expect(levels).toEqual(['half', 'rest'])
    const [held, before] = [extra.turn, plain.turn]
    pass(1, 40)
    expect(extra.turn).toBe(held)
    expect(plain.turn - before).toBeCloseTo(1, 1)
  })
})

test('one long frame, or a page that was hidden, changes nothing', () => {
  during(() => {
    const guard = budget()
    spin({ decorative: true })
    pass(1)
    for (const gap of [90, 400, 60_000]) {
      raf.frame((now += gap))
      pass(0.5)
      expect(guard.level).toBe('full')
    }
  })
})

test('it comes back by itself, without a jump, and catches nothing up', () => {
  during(() => {
    const guard = budget()
    const extra = spin({ decorative: true })
    pass(1)
    pass(2, 40)
    const held = extra.turn
    let biggest = 0
    for (let i = 0; i < 300; i++) {
      const was = extra.turn
      raf.frame((now += 16))
      biggest = Math.max(biggest, extra.turn - was)
    }
    expect(guard.level).toBe('full')
    expect(extra.turn).toBeGreaterThan(held + 1)
    // At half rate a step covers two frames, and never more.
    expect(biggest).toBeLessThan(0.0331)
  })
})

test('at half rate a loop is drawn every other frame and keeps its speed', () => {
  during(() => {
    const guard = budget()
    let drawn = 0
    let time = 0
    const stop = onFrame((delta) => ((time += delta), drawn++), true)
    spin()
    pass(1)
    for (let i = 0; i < 40 && guard.level === 'full'; i++) raf.frame((now += 40))
    expect(guard.level).toBe('half')
    ;[drawn, time] = [0, 0]
    pass(0.8)
    expect(drawn).toBe(25)
    expect(time).toBeCloseTo(0.8, 1)
    stop()
  })
})

test('when full motion keeps making frames late, the tries are further and further apart, up to a limit', () => {
  during(() => {
    const tries: number[] = []
    let time = 0
    const guard = budget({ onChange: (level) => level === 'full' && tries.push(time) })
    spin({ decorative: true })
    pass(1)
    while (time < 90) {
      const ms = guard.level === 'full' ? 40 : 16
      raf.frame((now += ms))
      time += ms / 1000
    }
    const waits = tries.slice(1).map((at, index) => at - tries[index])
    expect(waits[1]).toBeGreaterThan(waits[0] * 1.5)
    expect(Math.max(...waits)).toBeGreaterThan(8)
    expect(Math.max(...waits)).toBeLessThan(18)
  })
})

test('a decorative entrance is never left half done', async () => {
  let done = 0
  during(() => {
    budget()
    spin()
    pass(1)
    const card = { opacity: 0 }
    animate(card, { opacity: 1 }, { duration: 30, decorative: true, onComplete: () => done++ })
    pass(2, 40)
    expect(card.opacity).toBe(1)
    expect(done).toBe(1)
    // One that starts while motion rests is there at once.
    const next = { opacity: 0 }
    timeline({ decorative: true }).to(next, { opacity: 1 }, { duration: 30 }).play()
    pass(0.1, 40)
    expect(next.opacity).toBe(1)
  })
})

test('a page held still with speed 0 stays still at rest too', () => {
  during(() => {
    budget()
    spin()
    pass(3, 40)
    configure({ speed: 0 })
    const card = { opacity: 0 }
    animate(card, { opacity: 1 }, { decorative: true })
    pass(0.5, 40)
    expect(card.opacity).toBe(0)
    configure({ speed: 1 })
    pass(0.1, 40)
    expect(card.opacity).toBe(1)
  })
})

test('essential wins over decorative', () => {
  during(() => {
    budget()
    const thing = spin({ decorative: true, essential: true })
    pass(3, 40)
    expect(thing.turn).toBeCloseTo(3, 1)
  })
})

test('stopping it gives decorative motion back at once, and a newer budget is left alone', () => {
  during(() => {
    const first = budget()
    const extra = spin({ decorative: true })
    pass(3, 40)
    const held = extra.turn
    first.stop()
    pass(1, 40)
    expect(extra.turn).toBeCloseTo(held + 1, 1)
    const second = budget()
    first.stop()
    pass(3, 40)
    expect(second.level).toBe('rest')
  })
})

test('a lower rate can be asked for', () => {
  during(() => {
    const guard = budget({ fps: 24 })
    spin({ decorative: true })
    pass(3, 40)
    expect(guard.level).toBe('full')
    pass(2, 60)
    expect(guard.level).toBe('rest')
  })
})
