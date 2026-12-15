import type { Metadata } from 'next'
import { ContactForm } from '@/components/marketing/contact-form'
import { publicMetadata, SUPPORT_EMAIL } from '@/lib/branding'

export const metadata: Metadata = publicMetadata('/contact', 'Contact', `Send a message to ${SUPPORT_EMAIL}.`)

export default function ContactPage() {
  return (
    <article className="wrap grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
      <div className="lg:col-span-5">
        <h1 className="text-[clamp(36px,5vw,56px)]">Contact</h1>
        <div className="mt-4 grid gap-3 text-muted">
          <p>
            Email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. The form is addressed to that inbox.
          </p>
          <p>Privacy requests use the same form or that address. Choose Privacy as the topic.</p>
          <p>No phone number, postal address, or response-time promise is published.</p>
          <p>Account access problems, including a password reset, can be sent with the topic Account access.</p>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7">
        <ContactForm />
      </div>
    </article>
  )
}
