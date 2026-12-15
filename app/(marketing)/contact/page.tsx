import type { Metadata } from 'next'
import { ContactForm } from '@/components/marketing/contact-form'

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Send a message to the lauunchroom support inbox.',
}

export default function ContactPage() {
  return (
    <article className="wrap grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
      <div className="lg:col-span-5">
        <h1 className="text-[clamp(36px,5vw,56px)]">Contact</h1>
        <div className="mt-4 grid gap-3 text-muted">
          <p>Messages are stored in the lauunchroom support inbox and read by the operator of this deployment.</p>
          <p>Privacy requests use the same form. Choose Privacy as the topic. That is the privacy enquiry channel for this software.</p>
          <p>No public email address, phone number, postal address or response-time promise is published, because none has been designated.</p>
          <p>Account access problems, including password resets when email delivery is not configured, can be sent with the topic Account access.</p>
        </div>
      </div>
      <div className="rounded-2xl border border-line bg-surface p-5 lg:col-span-7">
        <ContactForm />
      </div>
    </article>
  )
}
