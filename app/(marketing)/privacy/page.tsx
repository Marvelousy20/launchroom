import type { Metadata } from 'next'
import { publicMetadata, SUPPORT_EMAIL } from '@/lib/branding'

export const metadata: Metadata = publicMetadata('/privacy', 'Privacy', 'How Lauunchroom handles personal data.')

export default function PrivacyPage() {
  return (
    <article className="wrap max-w-3xl py-12 lg:py-16">
      <p className="text-sm text-muted">Effective 11 December 2026</p>
      <h1 className="mt-2 text-[clamp(36px,5vw,56px)]">Privacy</h1>
      <p className="mt-4 text-muted">
        This notice describes the personal data Lauunchroom stores and sends. It is not a certificate of compliance, and Lauunchroom does not claim registration under the Nigeria Data Protection Act 2023.
      </p>
      <nav className="mt-6 flex flex-wrap gap-x-4 gap-y-2 text-sm" aria-label="On this page">
        <a href="#account">Account</a>
        <a href="#projects">Projects</a>
        <a href="#support">Support</a>
        <a href="#ai">AI</a>
        <a href="#cookies">Cookies</a>
        <a href="#rights">Rights</a>
      </nav>
      <section id="account" className="mt-8">
        <h2 className="text-2xl">Account</h2>
        <p className="mt-2 text-muted">Creating an account stores your name, email and a password hash. The password itself is not stored. A signed session cookie keeps you signed in. Password reset tokens are stored as hashes and expire after one hour.</p>
      </section>
      <section id="projects" className="mt-6">
        <h2 className="text-2xl">Projects, files and downloads</h2>
        <p className="mt-2 text-muted">Briefs, generated brands, site versions and approvals are stored on the server so you can return and download an updated version. Images you upload stay in the project and are included in a website download only when that site uses them. Deleting the account removes the user, projects and uploads from this server. A website you already downloaded is no longer on this server.</p>
        <p className="mt-2 text-muted">You can download a JSON export of your account data from Settings. The export does not include the password hash.</p>
      </section>
      <section id="support" className="mt-6">
        <h2 className="text-2xl">Support and enquiries</h2>
        <p className="mt-2 text-muted">The contact form stores your name, email, optional phone, topic and message, plus the network address used for rate limiting. A copy is addressed to {SUPPORT_EMAIL}. A downloaded business website does not send its contact form back to Lauunchroom. That form sends only to an address you configure after download.</p>
      </section>
      <section id="ai" className="mt-6">
        <h2 className="text-2xl">AI and other processors</h2>
        <p className="mt-2 text-muted">Brand marks, colours and page structure are produced from your brief. If an AI model is connected, a revision instruction and product names may be sent to that provider to interpret a change. Passwords and uploaded images are not sent. Reference links are stored and are not opened. Contact and password email, when sending is enabled, is delivered through Resend. Project data is stored so you can return to it.</p>
      </section>
      <section id="cookies" className="mt-6">
        <h2 className="text-2xl">Cookies and local storage</h2>
        <p className="mt-2 text-muted">The session cookie is essential. A short-lived cookie can hold a business description while you create an account. The colour theme is stored in local storage on your device. This build does not use advertising or analytics cookies.</p>
      </section>
      <section id="rights" className="mt-6">
        <h2 className="text-2xl">Access, correction and deletion</h2>
        <p className="mt-2 text-muted">Use the contact form and choose Privacy, or write to {SUPPORT_EMAIL}, to ask for access, correction or deletion. You can also delete the account yourself in Settings.</p>
      </section>
    </article>
  )
}
