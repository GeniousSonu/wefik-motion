import { StudioPage } from '@/components/studio-page'

const projects = [
  { title: 'Shieling house', place: 'Skye', year: '2024', text: 'Two rooms and a stove, on the footings of a summer hut.', image: '/images/landscapes/heather-mist.webp', alt: 'Low hills under mist, with heather in front' },
  { title: 'Terrace farm', place: 'Minho', year: '2023', text: 'Five levels, one for every wall that was already there.', image: '/images/landscapes/golden-terraces.webp', alt: 'Terraced hillside in evening light' },
  { title: 'Chapel room', place: 'Dyfed', year: '2022', text: 'A place to be quiet, for a village that had lost its own.', image: '/images/landscapes/misty-chapel.webp', alt: 'A small chapel on a hill in morning mist' },
  { title: 'House behind the dune', place: 'Jutland', year: '2021', text: 'You find it by the chimney.', image: '/images/landscapes/dune-road.webp', alt: 'A road running through pale dunes' },
  { title: 'Boathouse', place: 'Loch Etive', year: '2019', text: 'Oak above, granite below, water twice a day.', image: '/images/mountains/lake-range.webp', alt: 'A lake below a mountain range' },
]

export default function Demo() {
  return <StudioPage cover={{ image: '/images/landscapes/green-ridges.webp', alt: 'Green ridges, one behind another' }} projects={projects} />
}
