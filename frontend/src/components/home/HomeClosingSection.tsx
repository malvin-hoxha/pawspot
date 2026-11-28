import { Link } from 'react-router'

export function HomeClosingSection() {
  return (
    <section className="paw-home-closing" aria-labelledby="paw-home-closing-title">
      <span className="paw-home-mini-label">ΓΙΑ ΕΚΕΙΝΑ. ΓΙΑ ΤΟΥΣ ΑΝΘΡΩΠΟΥΣ ΤΟΥΣ.</span>
      <h2 id="paw-home-closing-title">
        Το σπίτι μπορεί να είναι<br />
        μια αγγελία μακριά.
      </h2>
      <p>Βοήθησε μια πατούσα να βρει τον δρόμο της.</p>
      <Link className="paw-home-button" to="/posts/create">
        Δημιούργησε αγγελία <span aria-hidden="true">+</span>
      </Link>
    </section>
  )
}
