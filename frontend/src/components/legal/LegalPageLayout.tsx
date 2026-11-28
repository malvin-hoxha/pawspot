import type { ReactNode } from 'react'
import { NavLink } from 'react-router'

type LegalPageLayoutProps = {
  title: string
  description: string
  children: ReactNode
}

type LegalSectionProps = {
  title: string
  children: ReactNode
}

export function LegalPageLayout({
  title,
  description,
  children,
}: LegalPageLayoutProps) {
  return (
    <article className="paw-public-page paw-legal-page">
      <header className="paw-legal-intro">
        <span className="paw-page-kicker">ΧΡΗΣΙΜΕΣ ΠΛΗΡΟΦΟΡΙΕΣ</span>
        <h1>{title}</h1>
        <p>{description}</p>
      </header>

      <p role="note" className="paw-legal-draft-note">
        Προσχέδιο — το περιεχόμενο δεν έχει ακόμη οριστικοποιηθεί.
      </p>

      <div className="paw-legal-layout">
        <nav className="paw-legal-nav" aria-label="Ενημερωτικές σελίδες">
          <NavLink to="/privacy">Πολιτική Απορρήτου</NavLink>
          <NavLink to="/terms">Όροι Χρήσης</NavLink>
          <NavLink to="/cookies">Cookies &amp; Αποθήκευση</NavLink>
        </nav>

        <div className="paw-legal-copy">
          {children}
        </div>
      </div>
    </article>
  )
}

export function LegalSection({ title, children }: LegalSectionProps) {
  return (
    <section className="paw-legal-section">
      <h2>{title}</h2>
      <div>{children}</div>
    </section>
  )
}

export function LegalTable({ children }: { children: ReactNode }) {
  return (
    <div
      className="paw-legal-table"
      role="region"
      aria-label="Πίνακας νομικών πληροφοριών"
      tabIndex={0}
    >
      <table>{children}</table>
    </div>
  )
}

export const legalLinkClass = 'paw-legal-link'

export const legalListClass = 'paw-legal-list'
