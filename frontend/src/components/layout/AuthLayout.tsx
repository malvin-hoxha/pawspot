import type { ReactNode } from 'react'
import { Link } from 'react-router'
import heroDog from '../../assets/home/hero-dog.jpg'
import communityCat from '../../assets/home/community-cat.jpg'
import { PawSpotBrand } from './PawSpotBrand'

interface AuthLayoutProps {
  eyebrow: string
  title: ReactNode
  description: string
  children: ReactNode
  compact?: boolean
}

function PawIcon() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="9" cy="9" rx="3.5" ry="5" transform="rotate(-25 9 9)" />
      <ellipse cx="17" cy="6" rx="3.5" ry="5" />
      <ellipse cx="25" cy="11" rx="3.5" ry="5" transform="rotate(25 25 11)" />
      <ellipse cx="4" cy="17" rx="3" ry="4" transform="rotate(-25 4 17)" />
      <path d="M9 23c0-6 5-12 9-10s11 10 9 14-6 0-10 0-8 1-8-4" />
    </svg>
  )
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0l-1 1-1-1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z" />
    </svg>
  )
}

export function AuthLayout({ eyebrow, title, description, children, compact = false }: AuthLayoutProps) {
  return (
    <div className="paw-auth-page">
      <section className="paw-auth-left" aria-labelledby="paw-auth-title">
        <div className="paw-auth-top">
          <PawSpotBrand className="paw-auth-brand" />
          <Link className="paw-auth-back" to="/">Πίσω στο PawSpot</Link>
        </div>

        <div className={`paw-auth-content${compact ? ' is-compact' : ''}`}>
          <span className="paw-auth-kicker">{eyebrow}</span>
          <h1 id="paw-auth-title">{title}</h1>
          <p className="paw-auth-description">{description}</p>
          {children}
        </div>

        <div className="paw-auth-bottom">
          <span>© 2026 PawSpot</span>
          <Link to="/privacy">Τα δεδομένα σου</Link>
        </div>
      </section>

      <aside className="paw-auth-visual" aria-label="Ενδεικτική προεπισκόπηση της κοινότητας PawSpot">
        <div className="paw-auth-community-preview">
          <span className="paw-auth-preview-eyebrow"><PawIcon />Κάθε αγγελία, μια ελπίδα.</span>
          <h2>Μια ματιά μπορεί<br />να τα φέρει σπίτι.</h2>

          <div className="paw-auth-preview-pet">
            <img src={heroDog} alt="Ενδεικτική φωτογραφία σκύλου" />
            <div><strong>Ενδεικτική αγγελία σκύλου</strong><span>Καλαμαριά, Θεσσαλονίκη</span></div>
            <span className="is-lost">Χάθηκε</span>
          </div>

          <div className="paw-auth-preview-pet">
            <img src={communityCat} alt="Ενδεικτική φωτογραφία γάτας" />
            <div><strong>Ενδεικτική αγγελία γάτας</strong><span>Τούμπα, Θεσσαλονίκη</span></div>
            <span className="is-found">Βρέθηκε</span>
          </div>

          <div className="paw-auth-preview-community">
            <span><HeartIcon /></span>
            <div>
              <strong>Για εκείνα. Για τους ανθρώπους τους.</strong>
              <small>Η επόμενη πληροφορία μπορεί να είναι η δική σου.</small>
            </div>
          </div>

          <p className="paw-auth-preview-caption">
            Ενδεικτική παρουσίαση σχεδιασμού — όχι πραγματικές αγγελίες.
          </p>
        </div>
      </aside>
    </div>
  )
}
