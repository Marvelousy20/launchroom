import type { BrandDirection, Brief, SiteDocument, SiteSection } from '@/lib/domain'
import { swatch } from '@/lib/brand'
import { customerFonts } from './fonts'
import { EnquiryForm } from './enquiry-form'
import './customer.css'

function hrefFor(base: string, slug: string) {
  if (slug === 'home') return base
  return `${base}/${slug}`
}

function whatsapp(number: string, message: string) {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`
}

export function SiteView({
  brand,
  site,
  brief,
  pageSlug,
  versionId,
  pathBase,
  enquirySlug,
}: {
  brand: BrandDirection
  site: SiteDocument
  brief: Brief
  pageSlug: string
  versionId: string
  pathBase: string
  enquirySlug?: string
}) {
  const page = site.pages.find((item) => item.slug === pageSlug) ?? site.pages[0]
  const fonts = customerFonts(brand.typography.pairId)
  const ink = swatch(brand, 'ink')
  const paper = swatch(brand, 'paper')
  const accent = swatch(brand, 'accent')
  const onAccent = swatch(brand, 'onAccent')
  const muted = swatch(brand, 'muted')
  const soft = swatch(brand, 'soft')
  const generalMessage = `Hello ${brief.businessName}, I would like to enquire.`

  function ActionLink({ label, productName, secondary = false }: { label: string; productName?: string; secondary?: boolean }) {
    const className = secondary ? 'cs-button-secondary' : 'cs-button'
    if (site.cta.kind === 'whatsapp' && site.cta.whatsappNumber) {
      const message = productName
        ? `Hello ${brief.businessName}, I would like to order ${productName}.`
        : generalMessage
      return (
        <a className={className} href={whatsapp(site.cta.whatsappNumber, message)}>
          {label}
        </a>
      )
    }
    if (site.cta.kind === 'booking' && site.cta.bookingUrl) {
      return (
        <a className={className} href={site.cta.bookingUrl}>
          {label}
        </a>
      )
    }
    return (
      <a className={className} href={`${hrefFor(pathBase, 'contact')}#message`}>
        {label}
      </a>
    )
  }

  function Section({ section }: { section: SiteSection }) {
    if (section.type === 'hero') {
      return (
        <section className="cs-hero">
          {brief.location ? <p className="cs-kicker">{brief.location}</p> : null}
          <h1 className={fonts.display}>{section.headline}</h1>
          <p>{section.subhead}</p>
          <div className="cs-actions">
            <ActionLink label={site.cta.label} />
          </div>
        </section>
      )
    }
    if (section.type === 'prose') {
      return (
        <section className="cs-section">
          <h2 className={fonts.display}>{section.heading}</h2>
          <div className="cs-prose">
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </section>
      )
    }
    if (section.type === 'points') {
      return (
        <section className="cs-section">
          <h2 className={fonts.display}>{section.heading}</h2>
          <div className="cs-points">
            {section.items.map((item) => (
              <article key={item.title}>
                <h3 className={fonts.display}>{item.title}</h3>
                <p>{item.body}</p>
              </article>
            ))}
          </div>
        </section>
      )
    }
    if (section.type === 'catalogue') {
      return (
        <section className="cs-section">
          <h2 className={fonts.display}>{section.heading}</h2>
          <p className="cs-prose">{section.intro}</p>
          <div className="cs-products">
            {section.products.map((product) => (
              <article key={product.id} className={product.imageAssetId ? 'cs-product' : 'cs-product no-photo'}>
                {product.imageAssetId ? (
                  // User uploads have unknown dimensions and are served from a private route.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={`/api/assets/${product.imageAssetId}`} alt={product.name} />
                ) : null}
                <div>
                  <h3 className={fonts.display}>{product.name}</h3>
                  {product.description ? <p>{product.description}</p> : null}
                  {product.price ? <p className="cs-price">{product.price}</p> : null}
                  {site.cta.kind === 'whatsapp' ? <ActionLink label={`Order ${product.name}`} productName={product.name} /> : null}
                </div>
              </article>
            ))}
          </div>
        </section>
      )
    }
    if (section.type === 'details') {
      return (
        <section className="cs-section">
          <h2 className={fonts.display}>{section.heading}</h2>
          <dl className="cs-details">
            {section.rows.map((row) => (
              <div key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      )
    }
    return (
      <section className="cs-section" id="message">
        <h2 className={fonts.display}>{section.heading}</h2>
        <p className="cs-prose">{section.intro}</p>
        <div className="cs-actions">
          <ActionLink label={site.cta.label} />
        </div>
        {enquirySlug ? (
          <EnquiryForm slug={enquirySlug} />
        ) : (
          <p>This private preview does not send the form. The downloaded website sends it only after you set formEndpoint in site.config.js. Until then, the page says that nothing was sent.</p>
        )}
      </section>
    )
  }

  return (
    <div
      className={`${fonts.body} customer-site`}
      data-layout={site.style.layout}
      data-prices={site.style.priceEmphasis ? 'true' : 'false'}
      data-site-version={versionId}
      lang={brief.language.toLowerCase().startsWith('en') ? 'en' : undefined}
      style={{
        ['--cs-ink' as string]: ink,
        ['--cs-paper' as string]: paper,
        ['--cs-accent' as string]: accent,
        ['--cs-on-accent' as string]: onAccent,
        ['--cs-muted' as string]: muted,
        ['--cs-soft' as string]: soft,
      }}
    >
      <a className="skip" href="#main">Skip to content</a>
      <header className="cs-header">
        <a className="cs-brand" href={pathBase}>
          {brief.useSuppliedLogo && brief.logoAssetId ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={`/api/assets/${brief.logoAssetId}`} alt="" />
          ) : (
            <span aria-hidden dangerouslySetInnerHTML={{ __html: brand.logos.symbol }} />
          )}
          <span className={fonts.display}>{brief.businessName}</span>
        </a>
        <nav className="cs-nav" aria-label="Pages">
          {site.navigation.map((item) => (
            <a key={item.slug} href={hrefFor(pathBase, item.slug)} aria-current={item.slug === page.slug ? 'page' : undefined}>
              {item.label}
            </a>
          ))}
        </nav>
        <details className="cs-menu">
          <summary>Menu</summary>
          {site.navigation.map((item) => (
            <a key={item.slug} href={hrefFor(pathBase, item.slug)}>
              {item.label}
            </a>
          ))}
        </details>
      </header>
      <main id="main" className="cs-main">
        {page.sections.map((section, index) => (
          <Section key={`${section.type}-${index}`} section={section} />
        ))}
      </main>
      <footer className="cs-footer">
        <p>{brief.businessName}</p>
      </footer>
    </div>
  )
}
