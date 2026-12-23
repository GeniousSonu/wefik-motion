import Menu from './menu'

// A server component. Only the part that moves is sent to the browser as script.
export default function Page() {
  return (
    <main>
      <h1>Our bread</h1>
      <Menu />
    </main>
  )
}
