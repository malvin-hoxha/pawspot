import { Link } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { PawSpotBrand } from './PawSpotBrand'

export function Footer() {
  const { user, isAuthenticated, isLoading, isError } = useAuth()

  return (
    <footer className="paw-shell-footer">
      <div className="paw-shell-footer-top">
        <div className="paw-shell-footer-brand">
          <PawSpotBrand />
          <p>Πλατφόρμα δημοσίευσης και αναζήτησης αγγελιών για χαμένα και βρεθέντα κατοικίδια.</p>
        </div>

        <nav className="paw-shell-footer-nav" aria-label="Πλοήγηση υποσέλιδου">
          <div>
            <h2>Η ΚΟΙΝΟΤΗΤΑ</h2>
            <Link to="/posts">Όλες οι αγγελίες</Link>
            <Link to="/posts?type=LOST">Χάθηκαν</Link>
            <Link to="/posts?type=FOUND">Βρέθηκαν</Link>
            <Link to="/posts/create">Νέα αγγελία</Link>
          </div>

          <div>
            <h2>Ο ΧΩΡΟΣ ΣΟΥ</h2>
            {isLoading ? (
              <span role="status">Φόρτωση λογαριασμού…</span>
            ) : isAuthenticated ? (
              <>
                <Link to="/posts/my">Οι αγγελίες μου</Link>
                <Link to="/messages">Τα μηνύματά μου</Link>
                <Link to="/account">Ο λογαριασμός μου</Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin/reports">Αναφορές διαχειριστή</Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login">Σύνδεση</Link>
                {!isError && <Link to="/register">Δημιουργία λογαριασμού</Link>}
              </>
            )}
          </div>

          <div>
            <h2>ΠΛΗΡΟΦΟΡΙΕΣ</h2>
            <Link to="/privacy">Πολιτική Απορρήτου</Link>
            <Link to="/terms">Όροι Χρήσης</Link>
            <Link to="/cookies">Cookies &amp; Αποθήκευση</Link>
          </div>
        </nav>
      </div>

      <div className="paw-shell-footer-bottom">
        <span>© 2026 PawSpot</span>
        <span>Οργανωμένη αναζήτηση και ιδιωτική επικοινωνία μεταξύ μελών.</span>
        <Link to="/">Επιστροφή στην αρχική</Link>
      </div>
    </footer>
  )
}
