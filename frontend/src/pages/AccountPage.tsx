import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router'
import axios from 'axios'
import { deleteAccount } from '../features/auth/api/auth.api'
import { useAuth } from '../features/auth/hooks/useAuth'

const accountDateFormatter = new Intl.DateTimeFormat('el-GR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
})

export function AccountPage() {
    const { user } = useAuth();
    const [password, setPassword] = useState('');
    const queryClient = useQueryClient();
    const navigate = useNavigate();

    const deletion = useMutation({
        mutationFn: deleteAccount,
        onSuccess: async () => {
            await queryClient.cancelQueries();
            queryClient.removeQueries({ queryKey: ['posts'] });
            queryClient.setQueryData(['auth','me'], null);
        }
    });

    const wrongPassword = axios.isAxiosError(deletion.error) && 
        deletion.error.config?.url === '/users/me' &&
        deletion.error.response?.status === 401;

    const initial = user?.name.trim().charAt(0).toLocaleUpperCase('el-GR') || '•';
    const memberSince = user?.createdAt
        ? accountDateFormatter.format(new Date(user.createdAt))
        : null;

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!window.confirm(
        'Η διαγραφή του λογαριασμού και των αγγελιών σου είναι οριστική. Θέλεις να συνεχίσεις;'
        )) return;

        try {
            await deletion.mutateAsync(password)
            navigate('/', { replace: true })
        } catch {
        // Το σφάλμα εμφανίζεται παρακάτω.
        }
    }

    return (
        <section className="paw-public-page paw-account-page">
            <div className="paw-account-intro">
                <span className="paw-page-kicker">Ο ΧΩΡΟΣ ΣΟΥ</span>
                <h1>Ο λογαριασμός μου.</h1>
                <p>Οι αγγελίες σου, οι συνομιλίες σου και οι ρυθμίσεις σου.</p>
            </div>

            <div className="paw-account-layout">
                <aside className="paw-account-profile">
                    <span className="paw-account-avatar" aria-hidden="true">{initial}</span>
                    <h2>{user?.name}</h2>
                    <p>{user?.email}</p>
                    {memberSince && <small>Μέλος από {memberSince}</small>}
                    <nav aria-label="Ο χώρος σου">
                        <Link to="/posts/my">Οι αγγελίες μου</Link>
                        <Link to="/messages">Τα μηνύματά μου</Link>
                        {user?.role === 'ADMIN' && <Link to="/admin/reports">Αναφορές διαχειριστή</Link>}
                    </nav>
                </aside>

                <section className="paw-account-danger">
                <span className="paw-page-kicker">ΡΥΘΜΙΣΕΙΣ ΛΟΓΑΡΙΑΣΜΟΥ</span>
                <h2>Διαγραφή λογαριασμού</h2>

                <p>
                    Θα διαγραφούν οριστικά ο λογαριασμός σου και οι αγγελίες σου.
                    Πληκτρολόγησε τον κωδικό σου για επιβεβαίωση.
                </p>

                <form onSubmit={handleSubmit} className="paw-account-delete-form">
                    <label htmlFor="delete-password">
                        Κωδικός πρόσβασης
                        <input
                            id="delete-password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={password}
                            onChange={event => setPassword(event.target.value)}
                        />
                    </label>

                    {deletion.isError && (
                        <p role="alert" className="paw-account-error">
                        {wrongPassword
                            ? 'Ο κωδικός δεν είναι σωστός.'
                            : 'Δεν ήταν δυνατή η διαγραφή. Προσπάθησε ξανά.'}
                        </p>
                    )}

                    <div className="paw-account-actions">
                        <button
                        type="submit"
                        disabled={deletion.isPending}
                        >
                        {deletion.isPending ? 'Διαγραφή...' : 'Διαγραφή λογαριασμού'}
                        </button>

                        <Link to="/">
                        Ακύρωση
                        </Link>
                    </div>
                </form>
                <Link className="paw-account-privacy" to="/privacy">Πολιτική Απορρήτου</Link>
                </section>
            </div>
        </section>
    )
}
