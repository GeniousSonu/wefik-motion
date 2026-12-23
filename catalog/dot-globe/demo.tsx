'use client'

import { DotGlobe, type DotGlobeProps, type Place } from '@/components/ui/dot-globe'

const lisbon: Place = [38.7, -9.1]
const oslo: Place = [59.9, 10.7]
const dakar: Place = [14.7, -17.5]
const nairobi: Place = [-1.3, 36.8]
const recife: Place = [-8.1, -34.9]
const kochi: Place = [9.9, 76.3]
const kyoto: Place = [35, 135.8]

export default function DotGlobeDemo(props: DotGlobeProps) {
  return <DotGlobe {...props} label="Seven harbours and the routes between them" places={[lisbon, oslo, dakar, nairobi, recife, kochi, kyoto]} routes={[[lisbon, oslo], [lisbon, dakar], [dakar, recife], [lisbon, nairobi], [nairobi, kochi], [kochi, kyoto]]} />
}
