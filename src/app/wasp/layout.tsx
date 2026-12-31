import { SubNav } from '@/components/wasp/SubNav'

export default function WaspLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SubNav />
      {children}
    </>
  )
}
