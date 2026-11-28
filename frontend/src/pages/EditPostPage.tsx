import { useState } from 'react'
import type { FormEvent } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { getPost, updatePost } from '../api/posts'
import type { PetPost, UpdatePostInput } from '../api/posts'
import { useAuth } from '../features/auth/hooks/useAuth'
import { PostFormGuide, PostManagementIntro } from '../components/posts/PostManagementLayout'

export function EditPostPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const postId = Number(id);
    const isValidId = Number.isSafeInteger(postId) && postId > 0;

    const {data:post, isPending, isError} = useQuery({
        queryKey: ['posts', 'detail', postId],
        queryFn: () => getPost(postId),
        enabled: isValidId,
        staleTime: 60_000,
        retry: false,
    });

    if (!isValidId) {
        return <div className="paw-public-page paw-management-state"><h1>Μη έγκυρη αγγελία.</h1></div>
    }

    if (isPending) {
        return (
            <div className="paw-public-page paw-post-form-page" aria-label="Φόρτωση αγγελίας">
                <div className="paw-management-intro paw-management-intro-skeleton" />
                <div className="paw-post-form-layout">
                    <div className="paw-post-form-panel paw-post-form-skeleton" />
                    <div className="paw-post-form-guide paw-post-form-guide-skeleton" />
                </div>
            </div>
        )
    }

    if (isError || !post) {
        return <div className="paw-public-page paw-management-state"><h1>Δεν βρέθηκε η αγγελία.</h1></div>
    }

    if (post.userId !== user?.id) {
        return (
            <div className="paw-public-page paw-management-state">
                <h1>Αυτή η αγγελία ανήκει σε άλλο μέλος.</h1>
                <p>Μπορείς να επεξεργαστείς μόνο τις δικές σου αγγελίες.</p>
                <Link to="/posts/my">Οι αγγελίες μου</Link>
            </div>
        )
    }

    return <EditPostForm key={post.id} post={post} />
}

function EditPostForm({ post }: { post: PetPost }) {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [validationError, setValidationError] = useState('');

    const [values, setValues] = useState({
        type: post.type,
        title: post.title,
        description: post.description,
        species: post.species,
        city: post.city,
        area: post.area ?? '',
        status: post.status,
    });

    const updateMutation = useMutation({
        mutationFn: (changes: UpdatePostInput) => updatePost(post.id, changes),
        onSuccess: async updated => { //updated: the PetPost returned from the patch
            await queryClient.invalidateQueries({queryKey: ['posts']});
            void navigate(`/posts/${updated.id}`);
        }
    });

    // Στέλνουμε μόνο τα πεδία που άλλαξαν.
    const changes: UpdatePostInput = {};

    if (values.type !== post.type) changes.type = values.type;
    if (values.title.trim() !== post.title) changes.title = values.title.trim();
    if (values.description.trim() !== post.description) {
        changes.description = values.description.trim();
    }
    if (values.species !== post.species) changes.species = values.species;
    if (values.city.trim() !== post.city) changes.city = values.city.trim();
    if (values.area.trim() !== (post.area ?? '')) {
        changes.area = values.area.trim();
    }
    if (values.status !== post.status) changes.status = values.status;

    const hasChanges = Object.keys(changes).length > 0;

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault()
         if (
            !values.title.trim() ||
            !values.description.trim() ||
            !values.city.trim()
        ) {
            setValidationError('Συμπλήρωσε τίτλο, περιγραφή και πόλη.')
            return
        }

        if (!hasChanges || updateMutation.isPending) return;

        setValidationError('');
        updateMutation.mutate(changes);

    }

    return (
        <section className="paw-public-page paw-post-form-page">
            <PostManagementIntro
                eyebrow="Η ΙΣΤΟΡΙΑ ΣΥΝΕΧΙΖΕΤΑΙ"
                title="Ενημέρωσε την αγγελία σου."
                description="Κράτα τις πληροφορίες ενημερωμένες για όσους μπορούν να βοηθήσουν."
            />

            <div className="paw-post-form-layout">
            <form onSubmit={handleSubmit} className="paw-post-form-panel">
                <div className="paw-post-form-grid">
                <label className="paw-post-field">
                    Κατηγορία
                    <select
                        value={values.type}
                        onChange={event =>
                            setValues(previous => ({
                            ...previous,
                            type: event.target.value as PetPost['type'],
                            }))
                        }
                    >
                        <option value="LOST">Χάθηκε</option>
                        <option value="FOUND">Βρέθηκε</option>
                    </select>
                </label>

                <label className="paw-post-field">
                    Είδος ζώου
                    <select
                        value={values.species}
                        onChange={event =>
                            setValues(previous => ({
                            ...previous,
                            species: event.target.value as PetPost['species'],
                            }))
                        }
                    >
                        <option value="DOG">Σκύλος</option>
                        <option value="CAT">Γάτα</option>
                        <option value="OTHER">Άλλο</option>
                    </select>
                </label>
                </div>

                <label className="paw-post-field">
                    Τίτλος αγγελίας *
                    <input
                        required
                        maxLength={255}
                        value={values.title}
                        onChange={event =>
                            setValues(previous => ({
                                ...previous,
                                title: event.target.value,
                            }))
                        }
                    />
                </label>

                <label className="paw-post-field">
                    Περιγραφή *
                    <textarea
                        required
                        rows={6}
                        maxLength={2000}
                        value={values.description}
                        onChange={event =>
                            setValues(previous => ({
                                ...previous,
                                description: event.target.value,
                            }))
                        }
                    />
                    <small>Μέχρι 2.000 χαρακτήρες.</small>
                </label>

                <div className="paw-post-form-grid">
                    <label className="paw-post-field">
                        Πόλη *
                        <input
                            required
                            maxLength={255}
                            value={values.city}
                            onChange={event =>
                                setValues(previous => ({
                                ...previous,
                                city: event.target.value,
                                }))
                            }
                        />
                    </label>

                    <label className="paw-post-field">
                        Περιοχή
                        <input
                            maxLength={255}
                            value={values.area}
                            onChange={event =>
                                setValues(previous => ({
                                ...previous,
                                area: event.target.value,
                                }))
                            }
                        />
                    </label>
                </div>

                    <label className="paw-post-field">
                        Κατάσταση
                        <select
                            value={values.status}
                            onChange={event =>
                                setValues(previous => ({
                                    ...previous,
                                    status: event.target.value as PetPost['status'],
                                }))
                            }
                        >
                            <option value="ACTIVE">Ενεργή</option>
                            <option value="RESOLVED">Επιλύθηκε</option>
                        </select>
                    </label>

                <div className="paw-post-upload is-readonly">
                    <span className="paw-post-field">Φωτογραφία αγγελίας</span>
                    {post.imageUrl ? (
                        <img src={post.imageUrl} alt={post.title} />
                    ) : (
                        <p>Δεν υπάρχει διαθέσιμη φωτογραφία.</p>
                    )}
                    <small>Η φωτογραφία διατηρείται και δεν αλλάζει από τη φόρμα επεξεργασίας.</small>
                </div>

                {validationError && (
                    <p role="alert" className="paw-post-form-error">
                        {validationError}
                    </p>
                )}

                {updateMutation.isError && (
                    <p role="alert" className="paw-post-form-error">
                        Δεν αποθηκεύτηκαν οι αλλαγές. Προσπάθησε ξανά.
                    </p>
                )}

                <div className="paw-post-form-actions">
                    <Link
                        to={`/posts/${post.id}`}
                    >
                        Ακύρωση
                    </Link>

                    <button
                        type="submit"
                        disabled={!hasChanges || updateMutation.isPending}
                    >
                        {updateMutation.isPending ? 'Αποθήκευση...' : 'Αποθήκευση αλλαγών'}
                    </button>
                </div>
            </form>
            <PostFormGuide />
            </div>
        </section>
    )
}
