import Image from 'next/image'

function Mark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden>
      <rect width="64" height="64" rx="6" fill="#2C241F" />
      <path d="M14 48V16h8.2L32 36.5 41.8 16H50v32h-7.2V28.2L32 44.8 21.2 28.2V48H14Z" fill="#F4EFE6" />
    </svg>
  )
}

export function MaisonShowcase() {
  return (
    <figure className="maison">
      <div className="maison-stage">
        <div className="maison-browser">
          <div className="maison-chrome">
            <span className="maison-dots" aria-hidden>
              <span />
              <span />
              <span />
            </span>
            <span className="maison-url">maisonelan.example</span>
          </div>
          <div className="maison-site">
            <header className="maison-nav">
              <span className="maison-word">
                <Mark className="h-7 w-7" />
                <span>Maison Élan</span>
              </span>
              <nav aria-label="Illustrative pages">
                <span>Collection</span>
                <span>Atelier</span>
                <span>Visit</span>
              </nav>
            </header>
            <div className="maison-hero">
              <Image
                src="/showcase/maison-hero.jpg"
                alt="Editorial photograph of a model in an ivory coat and cognac silk dress, standing in a sunlit stone atelier."
                width={1280}
                height={720}
                priority
              />
              <div>
                <p className="maison-kicker">Atelier light</p>
                <h2>Cut for the afternoon.</h2>
                <p>Ivory wool and cognac silk, made in small numbers.</p>
                <span className="maison-cta">View the edit</span>
              </div>
            </div>
            <div className="maison-looks">
              <article>
                <Image src="/showcase/maison-look.jpg" alt="The same model walking in the ivory coat and cognac dress." width={864} height={1152} />
                <h3>The Ivory Coat</h3>
              </article>
              <article>
                <Image src="/showcase/maison-seated.jpg" alt="The same model seated on a wooden bench, coat draped beside her." width={864} height={1152} />
                <h3>The Cognac Slip</h3>
              </article>
            </div>
          </div>
        </div>
        <div className="maison-row">
          <aside className="maison-card" aria-label="Brand identity">
            <Mark />
            <p className="maison-wordmark">Maison Élan</p>
            <div className="maison-swatches" aria-label="Palette">
              <span style={{ background: '#2C241F' }} title="#2C241F" />
              <span style={{ background: '#F4EFE6' }} title="#F4EFE6" />
              <span style={{ background: '#8E3B2E' }} title="#8E3B2E" />
              <span style={{ background: '#C4A484' }} title="#C4A484" />
            </div>
            <p className="maison-type">Instrument Serif · Manrope</p>
          </aside>
          <aside className="maison-card maison-pack" aria-label="Packaging">
            <Image
              src="/showcase/maison-bag.jpg"
              alt="Cream shopping bag, folded ivory wool, cognac silk and a blank clothing tag on a stone table."
              width={1152}
              height={864}
            />
            <div className="maison-tag">
              <Mark className="h-6 w-6" />
              <span>Maison Élan</span>
            </div>
          </aside>
          <aside className="maison-phone" aria-label="Mobile website">
            <div className="maison-site">
              <header className="maison-nav">
                <span className="maison-word">
                  <Mark className="h-6 w-6" />
                  <span>Maison Élan</span>
                </span>
              </header>
              <Image
                src="/showcase/maison-hero.jpg"
                alt=""
                width={1280}
                height={720}
              />
              <h2>Cut for the afternoon.</h2>
              <span className="maison-cta">View the edit</span>
            </div>
          </aside>
        </div>
        <p className="maison-download">Source and brand kit download with the approved version</p>
      </div>
      <figcaption>Illustrative brand, Maison Élan, created to show the platform. Not a customer project.</figcaption>
    </figure>
  )
}
