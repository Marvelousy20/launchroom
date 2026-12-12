import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Terms',
  description: 'Terms for using this Launchroom Studio deployment.',
}

export default function TermsPage() {
  return (
    <article className="wrap max-w-3xl py-12 lg:py-16">
      <p className="text-sm text-muted">Effective 11 December 2026</p>
      <h1 className="mt-2 text-[clamp(36px,5vw,56px)]">Terms</h1>
      <p className="mt-4 text-muted">
        These terms describe how this deployment of Launchroom Studio works today. They are not a lawyer’s advice. A governing law and venue have not been designated in the software, because they depend on the operator. Until that is published, raise a dispute through the contact form.
      </p>
      <section className="mt-8">
        <h2 className="text-2xl">The service</h2>
        <p className="mt-2 text-muted">Launchroom helps you describe a business, approve a brand direction, generate a website from facts you provide, revise it, and download an approved version. It is not a hosting provider, a domain registrar, a branding agency, a code editor, or a shop platform. Checkout, inventory, memberships and native scheduling are not part of the service.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Your responsibilities</h2>
        <p className="mt-2 text-muted">You are responsible for the accuracy of the business facts, prices, photos and contact details you enter. You are responsible for reviewing names and marks before treating them as exclusive. Launchroom does not clear trademarks. You must have the right to upload images you attach.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Approvals and output</h2>
        <p className="mt-2 text-muted">Generated copy and design are drafts until you approve a specific version. Automated checks are not a guarantee of legal compliance or accessibility. A download contains that approved version as static files. Later changes stay in the project until you approve and download them. You are responsible for deploying the files and for any form endpoint you configure.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Ownership</h2>
        <p className="mt-2 text-muted">You keep the business facts you supplied. The logo files, palette, page content and website source generated for an approved project are yours to use for that business, except for third-party fonts. Those fonts stay under the SIL Open Font License and are not included as font files. Launchroom keeps the platform software. Reference websites are inspiration only and are not copied. The download does not include private keys or account credentials.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Money</h2>
        <p className="mt-2 text-muted">This deployment does not charge. No price on a page is an offer. If billing is later enabled, amounts, allowances and cancellation must be shown before payment. Launchroom will not take payment for hosting, domains, or any feature that is not operating.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Your website and ending an account</h2>
        <p className="mt-2 text-muted">Launchroom does not host customer websites, register domains, or configure DNS. The README in the download explains how to preview the site locally and deploy it with a provider you choose. Deleting your account removes the account, projects and uploads from this server. Copies you already downloaded are not deleted from your computer. There is no cancellation fee because no fee is being collected.</p>
      </section>
      <section className="mt-6">
        <h2 className="text-2xl">Acceptable use and limits</h2>
        <p className="mt-2 text-muted">Do not use the service to break the law, abuse the contact forms, or upload files you do not have rights to. Generation and revision counts are capped per project while checkout is closed. The service can fail, and a failed download must not be treated as success.</p>
      </section>
    </article>
  )
}
