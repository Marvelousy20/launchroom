import { ForgotForm } from '@/components/auth-forms'
import { privateMetadata, SUPPORT_EMAIL } from '@/lib/branding'

export const metadata = { ...privateMetadata, title: 'Reset password' }

export default function ForgotPage() {
  return (
    <article className="wrap max-w-lg py-12">
      <h1 className="text-4xl">Reset password</h1>
      <p className="mt-2 text-muted">Enter the email on your account. If a reset link cannot be sent, use the contact form and choose Account access, or write to {SUPPORT_EMAIL}.</p>
      <div className="mt-6">
        <ForgotForm />
      </div>
    </article>
  )
}
