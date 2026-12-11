import { ForgotForm } from '@/components/auth-forms'

export default function ForgotPage() {
  return (
    <article className="wrap max-w-lg py-12">
      <h1 className="text-4xl">Reset password</h1>
      <p className="mt-2 text-muted">If email delivery is not configured, use the contact form and choose Account access. In local development, a reset link can be shown on this page.</p>
      <div className="mt-6">
        <ForgotForm />
      </div>
    </article>
  )
}
