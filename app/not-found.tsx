import Link from 'next/link'

export default function NotFound() {
  return (
    <main id="main" className="wrap py-20">
      <h1 className="text-4xl">Page not found</h1>
      <p className="mt-3 text-muted">That address is not part of Lauunchroom.</p>
      <Link className="btn btn-primary mt-6" href="/">Back home</Link>
    </main>
  )
}
