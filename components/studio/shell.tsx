import Link from 'next/link'
import { Suspense } from 'react'
import { signOut } from '@/app/actions/auth'
import { ThemeToggle } from '@/components/theme-toggle'
import { isOperator, requireUser } from '@/lib/auth'

const links = [
  ['/app', 'Projects'],
  ['/app/projects/new', 'New project'],
  ['/app/brand', 'Brand files'],
  ['/app/billing', 'Billing'],
  ['/app/settings', 'Settings'],
  ['/app/help', 'Help'],
] as const

export async function StudioFrame({ children }: { children: React.ReactNode }) {
  const user = await requireUser()
  const nav = (
    <nav className="studio-nav mt-4 grid gap-1" aria-label="Workspace">
      {links.map(([href, label]) => (
        <Link key={href} href={href}>
          {label}
        </Link>
      ))}
      {isOperator(user.email) ? <Link href="/app/support">Support inbox</Link> : null}
    </nav>
  )
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
      <aside className="border-b border-line bg-surface lg:min-h-screen lg:border-r lg:border-b-0">
        <div className="p-4">
          <Link href="/app" className="font-[family-name:var(--font-display)] text-lg no-underline">
            Lauunchroom
          </Link>
          <p className="truncate text-sm text-muted">{user.email}</p>
          <details className="mt-3 lg:hidden">
            <summary className="btn btn-secondary w-full">Menu</summary>
            {nav}
          </details>
          <div className="hidden lg:block">{nav}</div>
          <div className="mt-4 hidden lg:block">
            <ThemeToggle />
          </div>
          <form className="mt-4" action={signOut}>
            <button className="btn btn-ghost px-2" type="submit">Sign out</button>
          </form>
        </div>
      </aside>
      <div className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">
        <Suspense fallback={<p>Loading…</p>}>{children}</Suspense>
      </div>
    </div>
  )
}
