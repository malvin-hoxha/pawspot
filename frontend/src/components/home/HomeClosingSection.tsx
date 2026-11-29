import { Link } from 'react-router'

export function HomeClosingSection() {
  return (
    <section className="paw-home-closing" aria-labelledby="paw-home-closing-title">
      <span className="paw-home-mini-label">ΓΙΑ ΕΚΕΙΝΑ. ΓΙΑ ΤΟΥΣ ΑΝΘΡΩΠΟΥΣ ΤΟΥΣ.</span>
      <h2 id="paw-home-closing-title">Έχασες ή βρήκες κάποιο κατοικίδιο;</h2>
      <p>Δημοσίευσε μια αγγελία με φωτογραφία, περιγραφή και την περιοχή όπου χάθηκε ή βρέθηκε.</p>
      <Link className="paw-home-button" to="/posts/create">
        Δημιουργία αγγελίας
      </Link>
    </section>
  )
}
