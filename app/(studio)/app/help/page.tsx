import { providers, publishingOpen } from '@/lib/auth'
import { secretIsFromEnv } from '@/lib/store'

export default function HelpPage() {
  const status = providers()
  return (
    <article className="max-w-3xl">
      <h1 className="text-3xl">Help</h1>
      <div className="mt-4 grid gap-4 text-sm text-muted">
        <p>Start with a plain description. Save the brief after you correct the readback. Create a direction, approve it, build the site, revise if you need to, approve that exact version, then publish.</p>
        <p>Brand marks, colours and pages are produced on this server from your brief. {status.ai ? 'An AI model is configured and can help interpret a revision.' : 'No AI model is configured. Revisions use the built-in instructions: warmer, cooler, bolder, quieter, a new symbol, price emphasis, moving a named product, a shorter about page, or a headline in quotes.'}</p>
        <p>{status.email ? 'Email delivery is configured.' : 'Email delivery is not configured. Password reset links are shown only in local development. Use Contact and choose Account access if you cannot sign in.'}</p>
        <p>{publishingOpen() ? 'Publishing is available because checkout is closed.' : 'Publishing is paused because billing is enabled without a payment provider.'}</p>
        <p>{secretIsFromEnv() ? 'Session signing uses the configured secret.' : 'Session signing uses a secret stored on this server’s disk. Set SESSION_SECRET before running more than one server.'}</p>
        <p>Uploaded images stay private until a published page uses them. Reference links are not opened or copied.</p>
      </div>
    </article>
  )
}
