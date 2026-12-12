import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy',
  description: 'How this Launchroom Studio deployment handles personal data.',
}

export default function PrivacyPage() {
  return (
    <article className="wrap max-w-3xl py-12 lg:py-16">
      <p className="text-sm text-muted">Effective 11 December 2026</p>
      <h1 className="mt-2 text-[clamp(36px,5vw,56px)]">Privacy</h1>
      <p className="mt-4 text-muted">
        This notice describes the data this software actually stores and sends. It is written for this deployment. It is not a certificate of compliance, and it does not claim registration under the Nigeria Data Protection Act 2023. Whether that Act applies depends on the operator and the processing. The operator should confirm that before a public commercial launch.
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
        <p className="mt-2 text-muted">The Launchroom contact form stores your name, email, optional phone, topic and message, plus the network address used for rate limiting. If the operator has configured email delivery, a copy can be sent to the operator’s inbox. A downloaded business website does not send its contact form back to Launchroom. That form sends only to an address you configure after download.</p>
      </section>
      <section id="ai" className="mt-6">
        <h2 className="text-2xl">AI and other processors</h2>
        <p className="mt-2 text-muted">Brand marks, palettes and page structure are produced on this server from your brief. If the operator sets an OpenAI-compatible API key, revision text and product names may be sent to that provider to interpret a change. Passwords and uploaded images are not sent to the model. Reference links are stored and are not fetched. If email is configured, messages are sent through Resend. The host of this deployment is chosen by the operator. This build uses files on that server rather than a separate database.</p>
      </section>
      <section id="cookies" className="mt-6">
        <h2 className="text-2xl">Cookies and local storage</h2>
        <p className="mt-2 text-muted">The session cookie is essential. A short-lived cookie can hold a business description while you create an account. The colour theme is stored in local storage on your device. This build does not use advertising or analytics cookies.</p>
      </section>
      <section id="rights" className="mt-6">
        <h2 className="text-2xl">Access, correction and deletion</h2>
        <p className="mt-2 text-muted">Use the contact form and choose Privacy to ask for access, correction or deletion. You can also delete the account yourself in Settings. There is no separate published email address for privacy requests.</p>
      </section>
    </article>
  )
}
