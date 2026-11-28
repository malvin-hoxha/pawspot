import { Link } from 'react-router'

const steps = [
  {
    label: 'Μοιράσου.',
    chip: 'Δημοσίευση',
    title: <>Μοιράσου την<br />ιστορία του.</>,
    description: 'Πρόσθεσε φωτογραφία, περιγραφή και την περιοχή όπου χάθηκε ή βρέθηκε.',
    points: ['Μια καθαρή φωτογραφία', 'Περιοχή και ημερομηνία', 'Χαρακτηριστικά που ξεχωρίζουν'],
    action: 'Δημιούργησε αγγελία',
    to: '/posts/create',
    light: true,
  },
  {
    label: 'Αναζήτησε.',
    chip: 'Αναζήτηση',
    title: <>Βρες τη σωστή<br />αγγελία.</>,
    description: 'Αναζήτησε στην περιοχή σου και δες τα στοιχεία που μπορεί να ταιριάζουν.',
    points: ['Χαμένα και βρεθέντα ζωάκια', 'Αναζήτηση ανά περιοχή', 'Φίλτρα για όλα τα είδη'],
    action: 'Αναζήτησε αγγελίες',
    to: '#listings',
    light: false,
  },
  {
    label: 'Βοήθησε.',
    chip: 'Επικοινωνία',
    title: <>Κάνε την<br />επόμενη κίνηση.</>,
    description: 'Επικοινώνησε με τον άνθρωπο της αγγελίας και μοιράσου ό,τι γνωρίζεις.',
    points: ['Δες τα στοιχεία της αγγελίας', 'Σύγκρινε φωτογραφία και περιοχή', 'Μοιράσου μια χρήσιμη πληροφορία'],
    action: 'Βρες ποιον θα βοηθήσεις',
    to: '#listings',
    light: true,
  },
]

export function LostFoundSection() {
  return (
    <section id="how" className="paw-home-wrap paw-home-how" aria-labelledby="paw-home-how-title">
      <div className="paw-home-section-intro">
        <span className="paw-home-mini-label">ΑΠΛΑ. ΑΝΘΡΩΠΙΝΑ. ΜΑΖΙ.</span>
        <h2 id="paw-home-how-title">
          Μικρά βήματα.<br />
          Μεγάλη διαφορά.
        </h2>
        <p>
          Όταν ένα ζωάκι χάνεται, κάθε πληροφορία μετράει.<br />
          Το PawSpot βοηθά να φτάσει στον σωστό άνθρωπο.
        </p>
      </div>

      <div className="paw-home-steps">
        {steps.map((step) => (
          <article
            key={step.label}
            className={`paw-home-step-card ${step.light ? 'is-light' : ''}`}
          >
            <div className="paw-home-step-card-top">
              <span>{step.label}</span>
              <span>{step.chip}</span>
            </div>
            <h3>{step.title}</h3>
            <p>{step.description}</p>
            <ul>
              {step.points.map((point) => <li key={point}>{point}</li>)}
            </ul>
            {step.to.startsWith('#') ? (
              <a className="paw-home-button" href={step.to}>{step.action}</a>
            ) : (
              <Link className="paw-home-button" to={step.to}>{step.action}</Link>
            )}
          </article>
        ))}
      </div>
    </section>
  )
}
