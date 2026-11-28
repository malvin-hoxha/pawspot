import { Link } from 'react-router'

function PawMark() {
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

export function NotFoundPage() {
  return (
    <section className="paw-public-page paw-not-found-page">
      <header className="paw-not-found-intro">
        <span className="paw-page-kicker">PAWSPOT · 404</span>
        <h1>Χάσαμε αυτή τη σελίδα.</h1>
        <p>Ας γυρίσουμε σε ένα γνώριμο σημείο.</p>
      </header>

      <div className="paw-not-found-panel">
        <PawMark />
        <h2>Η σελίδα δεν βρέθηκε.</h2>
        <p>Η διεύθυνση μπορεί να άλλαξε ή η σελίδα να μην υπάρχει πλέον.</p>
        <div>
          <Link to="/">Στην αρχική</Link>
          <Link to="/posts">Δες τις αγγελίες</Link>
        </div>
      </div>
    </section>
  )
}
