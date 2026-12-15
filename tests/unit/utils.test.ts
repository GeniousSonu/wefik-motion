import { cn } from '@/lib/utils'

test('later Tailwind classes win and falsy values are dropped', () => {
  expect(cn('p-2', false, 'p-4')).toBe('p-4')
})
