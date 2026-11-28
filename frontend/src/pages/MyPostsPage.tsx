import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import { getMyPosts, deletePost } from '../api/posts'
import { PostCard } from '../components/posts/PostCard'
import { useEffect } from 'react'
import { PostManagementIntro } from '../components/posts/PostManagementLayout'

function visiblePages(currentPage: number, totalPages: number) {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index)

    const start = Math.min(Math.max(currentPage - 2, 0), totalPages - 5)
    return Array.from({ length: 5 }, (_, index) => start + index)
}

export function MyPostsPage() {

    const queryClient = useQueryClient();
    const [searchParams, setSearchParams] = useSearchParams();
    const parsedPage = Number(searchParams.get('page') ?? '0');
    const page = Number.isSafeInteger(parsedPage) && parsedPage >= 0
        ? parsedPage
        : 0;

    const { data, isPending, isError, refetch } = useQuery({
        queryKey: ['posts', 'my', page],
        queryFn: () => getMyPosts(page),
        staleTime: 60_000
    });

    const deleteMutation = useMutation({
        mutationFn: deletePost,
        onSuccess: () => {
            queryClient.invalidateQueries({queryKey: ['posts']});
        }
    })

    useEffect(() => {
        if (!data || page === 0 || page < data.totalPages) return;

        const lastPage = Math.max(0, data.totalPages - 1);
        setSearchParams(
            lastPage === 0 ? {} : { page: String(lastPage) },
            { replace: true }
        );
    }, [data, page, setSearchParams]);


    function changePage(nextPage: number) {
        setSearchParams(nextPage === 0 ? {} : {page: String(nextPage)});
    }

    return (
        <section className="paw-public-page paw-management-page">
            <PostManagementIntro
                eyebrow="Ο ΧΩΡΟΣ ΣΟΥ"
                title="Οι αγγελίες μου."
                description="Διαχειρίσου τις αγγελίες σου και ενημέρωσε την κοινότητα."
                action={<Link className="paw-management-primary" to="/posts/create">Νέα αγγελία +</Link>}
            />

            {deleteMutation.isError && (
                <p role="alert" className="paw-management-alert">
                    Δεν ήταν δυνατή η διαγραφή της αγγελίας. Προσπάθησε ξανά.
                </p>
            )}

            {isPending ? (
                <div className="paw-listing-grid" aria-label="Φόρτωση αγγελιών">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div className="paw-listing-skeleton" role="status" key={index}>
                            <span className="paw-home-sr-only">Φόρτωση αγγελίας</span>
                            <div />
                            <p />
                            <p />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <div className="paw-page-state" role="alert">
                    <h2>Δεν φορτώθηκαν οι αγγελίες σου.</h2>
                    <p>Δεν ήταν δυνατή η σύνδεση. Δοκίμασε ξανά σε λίγο.</p>
                    <button type="button" onClick={() => void refetch()}>
                        Προσπάθησε ξανά
                    </button>
                </div>
            ) : data.totalElements === 0 ? (
                <div className="paw-page-state">
                    <h2>Η ιστορία ξεκινά από εσένα.</h2>
                    <p>Δημιούργησε μια αγγελία για να εμφανιστεί εδώ.</p>
                    <Link to="/posts/create">Νέα αγγελία</Link>
                </div>
            ) : data.content.length === 0 ? (
                <p className="paw-management-transition" aria-live="polite">Μετάβαση σε διαθέσιμη σελίδα…</p>
            ) : (
                <>
                <div className="paw-management-results">
                    <p>{data.totalElements} {data.totalElements === 1 ? 'αγγελία' : 'αγγελίες'}</p>
                </div>

                <div className="paw-listing-grid">
                    {data.content.map(post => (
                        <PostCard
                            key={post.id}
                            post={post}
                            variant="management"
                            managementActions={
                                <>
                                <Link to={`/posts/${post.id}/edit`}>Επεξεργασία</Link>
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!window.confirm('Να διαγράψεις οριστικά αυτή την αγγελία;')) return;
                                        deleteMutation.reset();
                                        deleteMutation.mutate(post.id);
                                    }}
                                    disabled={deleteMutation.isPending}
                                >
                                    Διαγραφή
                                </button>
                                </>
                            }
                        />
                    ))}
                </div>

                {data.totalPages > 1 && (
                    <nav className="paw-listings-pagination" aria-label="Σελίδες των αγγελιών μου">
                    <button
                        type="button"
                        disabled={data.first}
                        onClick={() => changePage(page - 1)}
                        aria-label="Προηγούμενη σελίδα"
                    >
                        ←
                    </button>

                    {visiblePages(page, data.totalPages).map(pageNumber => (
                        <button
                            type="button"
                            className={pageNumber === page ? 'is-active' : ''}
                            aria-current={pageNumber === page ? 'page' : undefined}
                            aria-label={`Σελίδα ${pageNumber + 1}`}
                            onClick={() => changePage(pageNumber)}
                            key={pageNumber}
                        >
                            {pageNumber + 1}
                        </button>
                    ))}

                    <button
                        type="button"
                        disabled={data.last}
                        onClick={() => changePage(page + 1)}
                        aria-label="Επόμενη σελίδα"
                    >
                        →
                    </button>
                    </nav>
                )}
                </>
            )}
        </section>
  )
}
