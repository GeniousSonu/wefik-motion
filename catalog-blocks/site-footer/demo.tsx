import { SiteFooter } from '@/components/site-footer'

export default function Demo() {
  return (
    <SiteFooter
      onSubscribe={(_email) => { /* no-op in demo */ }}
    />
  )
}
