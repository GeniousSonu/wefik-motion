import { ContactSection } from '@/components/contact-section'

export default function Demo() {
  return (
    <ContactSection
      heading="Get in touch."
      onSubmit={async (_data) => {
        await new Promise((resolve) => setTimeout(resolve, 800))
      }}
    />
  )
}
