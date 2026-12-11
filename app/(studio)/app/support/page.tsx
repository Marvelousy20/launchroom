import { notFound } from 'next/navigation'
import { isOperator, requireUser } from '@/lib/auth'
import { readDb } from '@/lib/store'
import { formatWhen } from '@/lib/text'

export default async function SupportPage() {
  const user = await requireUser()
  if (!isOperator(user.email)) notFound()
  const db = await readDb()
  const messages = [...db.supportMessages].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  return (
    <div>
      <h1 className="text-3xl">Support inbox</h1>
      <p className="mt-2 text-sm text-muted">Messages saved by the contact form for this operator account.</p>
      {messages.length === 0 ? <p className="mt-6 text-sm text-muted">No messages yet.</p> : (
        <ul className="mt-6 grid gap-3">
          {messages.map((message) => (
            <li key={message.id} className="rounded-2xl border border-line p-4 text-sm">
              <p className="font-semibold">{message.name} · {message.email}</p>
              <p className="text-muted">{message.category} · {formatWhen(message.createdAt)}{message.phone ? ` · ${message.phone}` : ''}</p>
              <p className="mt-2 whitespace-pre-wrap">{message.message}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
