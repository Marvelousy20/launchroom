import type { Metadata } from 'next'
import { publicMetadata, SUPPORT_EMAIL } from '@/lib/branding'

export const metadata: Metadata = publicMetadata('/terms', 'Terms', 'Terms for using Lauunchroom.')

export default function TermsPage() {
  return (
    <article className="wrap max-w-3xl py-12 lg:py-16">
      <p className="text-sm text-muted">Effective 11 December 2026</p>
      <h1 className="mt-2 text-[clamp(36px,5vw,56px)]">Terms</h1>
      <p className="mt-4 text-muted">
        These terms govern use of Lauunchroom at lauunchroom.com. They are not legal advice. A governing law and venue have not been chosen. Raise a dispute through the contact form or {SUPPORT_EMAIL}.
      </p>
      <section className="mt-8">
        <h2 className="text-2xl">The service</h2>
        <p className="mt-2 text-muted">Lauunchroom helps you describe a business, approve a brand direction, generate a website from facts you provide, revise it, and download an approved version. It is not a hosting provider, a domain registrar, a branding agency, a code editor, or a shop platform. Checkout, inventory, memberships and native scheduling are not part of the service.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Your responsibilities</h2>
        <p className="mt-2 text-muted">You are responsible for the accuracy of the business facts, prices, photos and contact details you enter. You are responsible for reviewing names and marks before treating them as exclusive. Lauunchroom does not clear trademarks. You must have the right to upload images you attach.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Approvals and output</h2>
        <p className="mt-2 text-muted">Generated copy and design are drafts until you approve a specific version. Automated checks are not a guarantee of legal compliance or accessibility. A download contains that approved version as static files. Later changes stay in the project until you approve and download them. You are responsible for deploying the files and for any form endpoint you configure.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Ownership</h2>
        <p className="mt-2 text-muted">You keep the business facts you supplied. The logo files, palette, page content and website source generated for an approved project are yours to use for that business, except for third-party fonts. Those fonts stay under the SIL Open Font License and are not included as font files. Lauunchroom keeps the platform software. Reference websites are inspiration only and are not copied. The download does not include private keys or account credentials.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Money</h2>
        <p className="mt-2 text-muted">Starter is free. Professional is $29 per month. Business is $79 per month. The pricing page lists what each plan includes. A paid plan begins after Lauunchroom confirms the request with you. Lauunchroom does not sell hosting or domain registration.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Your website and ending an account</h2>
        <p className="mt-2 text-muted">Lauunchroom does not host customer websites, register domains, or configure DNS. The README in the download explains how to preview the site locally and deploy it with a provider you choose. Deleting your account removes the account, projects and uploads from this server. Copies you already downloaded stay on your computer. To end a paid plan, write to support@lauunchroom.com.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Acceptable use and limits</h2>
        <p className="mt-2 text-muted">Do not use the service to break the law, abuse the contact forms, or upload files you do not have rights to. Generation and revision counts follow the plan on the account. The service can fail, and a failed download must not be treated as success.</p>
      </section>
    </article>
  )
}
