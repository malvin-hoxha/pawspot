import { type FormEvent, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { Link } from 'react-router'
import axios from 'axios'
import { AuthLayout } from '../components/layout/AuthLayout'
import { register } from '../features/auth/api/auth.api'

export function RegisterPage() {
  const [formError, setFormError] = useState('')
  const registration = useMutation({ mutationFn: register })

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError('')

    const form = new FormData(event.currentTarget)
    const name = String(form.get('name') ?? '').trim()
    const email = String(form.get('email') ?? '').trim()
    const password = String(form.get('password') ?? '')
    const confirmation = String(form.get('confirmation') ?? '')

    if (!name) {
      setFormError('Συμπλήρωσε το όνομά σου.')
      return
    }
    if (password !== confirmation) {
      setFormError('Οι κωδικοί δεν ταιριάζουν.')
      return
    }
    if (new TextEncoder().encode(password).length > 72) {
      setFormError('Ο κωδικός είναι πολύ μεγάλος.')
      return
    }

    registration.mutate({ name, email, password })
  }

  if (registration.isSuccess) {
    return (
      <AuthLayout
        compact
        eyebrow="ΚΑΛΩΣ ΗΡΘΕΣ ΣΤΗΝ ΚΟΙΝΟΤΗΤΑ"
        title={<>Ο λογαριασμός<br />δημιουργήθηκε.</>}
        description="Μπορείς τώρα να συνδεθείς στο PawSpot."
      >
        <div className="paw-auth-success" role="status">
          <p>Η εγγραφή ολοκληρώθηκε με επιτυχία.</p>
          <Link className="paw-auth-submit" to="/login">Μετάβαση στη σύνδεση</Link>
        </div>
      </AuthLayout>
    )
  }

  const emailExists = axios.isAxiosError(registration.error) &&
    registration.error.response?.status === 409

  return (
    <AuthLayout
      compact
      eyebrow="ΓΙΝΕ ΜΕΡΟΣ ΤΗΣ ΚΟΙΝΟΤΗΤΑΣ"
      title={<>Μαζί, λίγο<br />πιο κοντά.</>}
      description="Δημοσίευσε αγγελίες και βοήθησε ζώα να επιστρέψουν σπίτι."
    >
      <form className="paw-auth-form paw-auth-register-form" onSubmit={handleSubmit}>
        <label htmlFor="register-name">Όνομα</label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          placeholder="Το όνομά σου"
          required
        />

        <label htmlFor="register-email">Email</label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
        />

        <label htmlFor="register-password">Κωδικός πρόσβασης</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="Τουλάχιστον 6 χαρακτήρες"
          minLength={6}
          required
        />
        <small>Τουλάχιστον 6 χαρακτήρες και έως 72 bytes.</small>

        <label htmlFor="register-confirmation">Επιβεβαίωση κωδικού</label>
        <input
          id="register-confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          placeholder="Ξανά ο κωδικός σου"
          required
        />

        {(formError || registration.isError) && (
          <p className="paw-auth-error" role="alert">
            {formError || (emailExists
              ? 'Υπάρχει ήδη λογαριασμός με αυτό το email.'
              : 'Δεν ήταν δυνατή η εγγραφή. Προσπάθησε ξανά.')}
          </p>
        )}

        <button className="paw-auth-submit" type="submit" disabled={registration.isPending}>
          {registration.isPending ? 'Δημιουργία…' : 'Εγγραφή'}
        </button>
      </form>

      <p className="paw-auth-switch">
        Έχεις ήδη λογαριασμό; <Link to="/login">Σύνδεση</Link>
      </p>
    </AuthLayout>
  )
}
