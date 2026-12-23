import { CtaBanner } from '@/components/cta-banner'

export default function Demo() {
  return (
    <CtaBanner
      heading="Your next walk is waiting."
      body="Footpath Press publishes hand-drawn walking guides for routes the OS map does not tell you about."
      actions={[
        { label: 'Browse guides', href: '#' },
        { label: 'Order a bundle', href: '#' },
        { label: 'Gift a walk', href: '#' },
        { label: 'Wholesale enquiries', href: '#' },
      ]}
    />
  )
}
