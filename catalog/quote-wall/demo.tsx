'use client'

import { QuoteWall, type QuoteWallProps } from '@/components/ui/quote-wall'

// The swimming pool and the people are invented.
const quotes = [
  { text: 'I came for one length in 2019 and have not missed a Thursday since.', author: 'T. Marsh', role: 'Swims before work' },
  { text: 'The water is fourteen degrees and nobody pretends otherwise. There is soup afterwards.', author: 'P. Nkosi', role: 'Winter member' },
  { text: 'My daughter learned to dive here, in the rain, with the whole bench cheering.', author: 'Y. Sato', role: 'Saturday lessons' },
  { text: 'There is a hoist, it works, and I have never had to ask twice.', author: 'C. Lund', role: 'Swims on Mondays' },
  { text: 'They wrote the lane speeds in plain words. I am proudly in "steady, may stop to talk".', author: 'M. Ferreira', role: 'Steady lane' },
  { text: 'Floodlit swims in October, steam coming off the water. Go once and you will see.', author: 'R. Obi', role: 'Evening swimmer' },
  { text: 'I am eighty-one. The lifeguards know my name and exactly how I take my tea.', author: 'J. Holt', role: 'Member since 1962' },
  { text: 'Hot showers. Real hooks. Whoever designed the changing rooms has been swimming before.', author: 'S. Veld', role: 'Lunchtime lanes' },
  { text: 'We held our wedding party on the grass and half the guests ended up in the pool.', author: 'F. Osei', role: 'Hired the lawn' },
  { text: 'Quiet hour is properly quiet. No music, low lights, no whistles.', author: 'D. Sørensen', role: 'Quiet hour' },
  { text: 'I read on the terrace and swim when the chapter ends. Best four pounds in town.', author: 'L. Patel', role: 'Day visitor' },
  { text: 'It nearly closed twice. The people who swim here are the reason it did not.', author: 'A. Boyko', role: 'Volunteer' },
]

export default function QuoteWallDemo(props: Partial<QuoteWallProps>) {
  return (
    <div className="w-full min-w-0 px-4">
      <QuoteWall {...props} quotes={quotes} />
    </div>
  )
}
