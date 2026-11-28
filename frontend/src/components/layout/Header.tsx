import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { useLogout } from '../../features/auth/hooks/useLogout'
import { PawSpotBrand } from './PawSpotBrand'

const navLinks = [
  { label: 'Αρχική', to: '/' },
  { label: 'Χαμένα', to: '/posts?type=LOST' },
  { label: 'Βρέθηκαν', to: '/posts?type=FOUND' },
  { label: 'Μηνύματα', to: '/messages' },
]

function AuthSkeleton() {
  return (
    <div className="paw-shell-auth-skeleton" aria-label="Φόρτωση ενεργειών λογαριασμού" role="status">
      <span />
      <span />
    </div>
  )
}

export function Header() {
  const { user, isAuthenticated, isLoading, isError } = useAuth()
  const logout = useLogout()
  const location = useLocation()
  const profileMenuRef = useRef<HTMLDetailsElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)

  const activeType = new URLSearchParams(location.search).get('type')

  function isNavActive(to: string) {
    if (to === '/') return location.pathname === '/'

    if (to.startsWith('/posts?')) {
      if (location.pathname !== '/posts') return false
      const linkType = new URLSearchParams(to.split('?')[1] ?? '').get('type')
      return linkType === activeType
    }

    return location.pathname === to || location.pathname.startsWith(`${to}/`)
  }

  function closeMenus() {
    setMenuOpen(false)
    if (profileMenuRef.current) profileMenuRef.current.open = false
  }

  useEffect(() => {
    setMenuOpen(false)
    if (profileMenuRef.current) profileMenuRef.current.open = false
  }, [location.pathname, location.search])

  useEffect(() => {
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') closeMenus()
    }

    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [])

  function logoutUser() {
    closeMenus()
    logout.mutate()
  }

  return (
    <header className="paw-shell-header">
      <PawSpotBrand onClick={closeMenus} />

      <nav className="paw-shell-desktop-nav" aria-label="Κύρια πλοήγηση">
        {navLinks.map((link) => {
          const active = isNavActive(link.to)

          return (
            <Link
              key={link.label}
              to={link.to}
              aria-current={active ? 'page' : undefined}
              onClick={closeMenus}
            >
              {link.label}
            </Link>
          )
        })}
      </nav>

      <div className="paw-shell-header-actions">
        {isLoading ? (
          <AuthSkeleton />
        ) : isError ? (
          <Link className="paw-shell-text-link" to="/login" onClick={closeMenus}>
            Σύνδεση
          </Link>
        ) : isAuthenticated ? (
          <>
            <details className="paw-shell-profile" ref={profileMenuRef}>
              <summary aria-label={`Μενού λογαριασμού για ${user?.name ?? 'χρήστη'}`}>
                <span>{user?.name?.charAt(0).toLocaleUpperCase('el') ?? 'Χ'}</span>
              </summary>
              <div className="paw-shell-profile-menu">
                <span className="paw-shell-profile-caption">{user?.name ?? 'Ο λογαριασμός μου'}</span>
                <Link to="/account" onClick={closeMenus}>Ο λογαριασμός μου</Link>
                <Link to="/posts/my" onClick={closeMenus}>Οι αγγελίες μου</Link>
                <Link to="/messages" onClick={closeMenus}>Τα μηνύματά μου</Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin/reports" onClick={closeMenus}>Αναφορές διαχειριστή</Link>
                )}
                <hr />
                <button type="button" disabled={logout.isPending} onClick={logoutUser}>
                  {logout.isPending ? 'Αποσύνδεση…' : 'Αποσύνδεση'}
                </button>
              </div>
            </details>

            <Link className="paw-shell-primary-action" to="/posts/create" onClick={closeMenus}>
              Νέα αγγελία <span aria-hidden="true">+</span>
            </Link>
          </>
        ) : (
          <>
            <Link className="paw-shell-text-link" to="/login" onClick={closeMenus}>
              Σύνδεση
            </Link>
            <Link className="paw-shell-primary-action" to="/register" onClick={closeMenus}>
              Εγγραφή
            </Link>
          </>
        )}
      </div>

      <button
        type="button"
        className="paw-shell-menu-button"
        aria-expanded={menuOpen}
        aria-controls="paw-shell-mobile-navigation"
        aria-label={menuOpen ? 'Κλείσιμο μενού' : 'Άνοιγμα μενού'}
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span aria-hidden="true">{menuOpen ? '×' : '☰'}</span>
      </button>

      {menuOpen && (
        <nav
          id="paw-shell-mobile-navigation"
          className="paw-shell-mobile-nav"
          aria-label="Πλοήγηση για κινητά"
        >
          {navLinks.map((link) => {
            const active = isNavActive(link.to)

            return (
              <Link
                key={link.label}
                to={link.to}
                aria-current={active ? 'page' : undefined}
                onClick={closeMenus}
              >
                {link.label}
              </Link>
            )
          })}

          <div className="paw-shell-mobile-account">
            {isLoading ? (
              <AuthSkeleton />
            ) : isError ? (
              <Link to="/login" onClick={closeMenus}>Σύνδεση</Link>
            ) : isAuthenticated ? (
              <>
                <span className="paw-shell-mobile-user">Συνδεδεμένος ως {user?.name}</span>
                <Link to="/account" onClick={closeMenus}>Ο λογαριασμός μου</Link>
                <Link to="/posts/my" onClick={closeMenus}>Οι αγγελίες μου</Link>
                {user?.role === 'ADMIN' && (
                  <Link to="/admin/reports" onClick={closeMenus}>Αναφορές διαχειριστή</Link>
                )}
                <Link to="/posts/create" onClick={closeMenus}>Νέα αγγελία</Link>
                <button type="button" disabled={logout.isPending} onClick={logoutUser}>
                  {logout.isPending ? 'Αποσύνδεση…' : 'Αποσύνδεση'}
                </button>
              </>
            ) : (
              <>
                <Link to="/login" onClick={closeMenus}>Σύνδεση</Link>
                <Link to="/register" onClick={closeMenus}>Εγγραφή</Link>
              </>
            )}
          </div>
        </nav>
      )}
    </header>
  )
}
