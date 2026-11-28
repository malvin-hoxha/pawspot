import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import axios from 'axios'
import { AuthLayout } from '../components/layout/AuthLayout'
import { useLogin } from '../features/auth/hooks/useLogin'

function EyeIcon({ hidden }: { hidden: boolean }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {hidden && <path d="m4 4 16 16" />}
    </svg>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const login = useLogin()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const from = location.state?.from
  const redirectTo = from ? `${from.pathname}${from.search}${from.hash}` : '/'
  const errorResponse = axios.isAxiosError(login.error) ? login.error.response : undefined
  const retryAfterSeconds = Number(errorResponse?.headers['retry-after'])
  let errorMessage = 'Δεν ήταν δυνατή η σύνδεση. Προσπάθησε ξανά.'

  if (errorResponse?.status === 401) {
    errorMessage = 'Λάθος email ή κωδικός. Δοκίμασε ξανά.'
  } else if (errorResponse?.status === 429) {
    errorMessage = 'Πολλές προσπάθειες σύνδεσης. Δοκίμασε αργότερα.'
    if (Number.isSafeInteger(retryAfterSeconds) && retryAfterSeconds > 0) {
      errorMessage = `Πολλές προσπάθειες σύνδεσης. Περίμενε ${retryAfterSeconds} ` +
        'δευτερόλεπτα πριν δοκιμάσεις ξανά.'
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await login.mutateAsync({ email: email.trim(), password })
      navigate(redirectTo, { replace: true })
    } catch {
      // Το μήνυμα εμφανίζεται μέσω του login.isError.
    }
  }

  return (
    <AuthLayout
      eyebrow="ΧΑΙΡΟΜΑΣΤΕ ΠΟΥ ΕΙΣΑΙ ΕΔΩ"
      title={<>Καλώς<br />επέστρεψες.</>}
      description="Μια κοινότητα που νοιάζεται, σε περιμένει."
    >
      <form className="paw-auth-form" onSubmit={handleSubmit}>
        <label htmlFor="login-email">Email</label>
        <input
          id="login-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          value={email}
          onChange={event => setEmail(event.target.value)}
        />

        <label className="paw-auth-password-label" htmlFor="login-password">Κωδικός πρόσβασης</label>
        <div className="paw-auth-password-field">
          <input
            id="login-password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="current-password"
            placeholder="Ο κωδικός σου"
            required
            value={password}
            onChange={event => setPassword(event.target.value)}
          />
          <button
            type="button"
            aria-label={showPassword ? 'Απόκρυψη κωδικού' : 'Εμφάνιση κωδικού'}
            aria-pressed={showPassword}
            onClick={() => setShowPassword(value => !value)}
          >
            <EyeIcon hidden={showPassword} />
          </button>
        </div>

        {login.isError && <p className="paw-auth-error" role="alert">{errorMessage}</p>}

        <button className="paw-auth-submit" type="submit" disabled={login.isPending}>
          {login.isPending ? 'Σύνδεση…' : 'Σύνδεση'}
        </button>
      </form>

      <p className="paw-auth-switch">
        Πρώτη φορά εδώ; <Link to="/register">Δημιουργία λογαριασμού</Link>
      </p>
      <Link className="paw-auth-guest" to="/posts">Περιήγηση ως επισκέπτης</Link>
    </AuthLayout>
  )
}
