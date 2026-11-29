import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PawSpotBrand } from './PawSpotBrand'

interface AuthLayoutProps {
  title: ReactNode
  description: string
  children: ReactNode
  compact?: boolean
}

const features = [
  {
    title: 'Αναζήτηση αγγελιών',
    description: 'Φίλτρα ανά πόλη, κατηγορία και είδος κατοικιδίου.',
  },
  {
    title: 'Διαχείριση αγγελιών',
    description: 'Δημοσίευση και ενημέρωση των δικών σου αγγελιών.',
  },
  {
    title: 'Ιδιωτική επικοινωνία',
    description: 'Ανταλλαγή πληροφοριών με τον δημιουργό μιας αγγελίας.',
  },
]

export function AuthLayout({ title, description, children, compact = false }: AuthLayoutProps) {
  return (
    <div className="paw-auth-page">
      <section className="paw-auth-left" aria-labelledby="paw-auth-title">
        <div className="paw-auth-top">
          <PawSpotBrand className="paw-auth-brand" />
          <Link className="paw-auth-back" to="/">Πίσω στην αρχική</Link>
        </div>

        <div className={`paw-auth-content${compact ? ' is-compact' : ''}`}>
          <h1 id="paw-auth-title">{title}</h1>
          <p className="paw-auth-description">{description}</p>
          {children}
        </div>

        <div className="paw-auth-bottom">
          <span>© 2026 PawSpot</span>
        </div>
      </section>

      <aside className="paw-auth-visual" aria-label="Λειτουργίες του PawSpot">
        <div className="paw-auth-community-preview">
          <h2>Χαμένα και βρεθέντα κατοικίδια</h2>

          <div className="paw-auth-feature-list">
            {features.map(feature => (
              <article className="paw-auth-feature-card" key={feature.title}>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </aside>
    </div>
  )
}
