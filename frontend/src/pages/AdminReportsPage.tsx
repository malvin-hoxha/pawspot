import { useEffect } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useSearchParams } from 'react-router'
import {
    getPendingReports,
    reportReasons,
    dismissReport,
    removeReportedPost,
} from '../api/reports'
import { useAuth } from '../features/auth/hooks/useAuth'

function visiblePages(currentPage: number, totalPages: number) {
    if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index)

    const start = Math.min(Math.max(currentPage - 2, 0), totalPages - 5)
    return Array.from({ length: 5 }, (_, index) => start + index)
}

export function AdminReportsPage() {
    const { user } = useAuth();
    
    const queryClient = useQueryClient();
    const dismiss = useMutation({
        mutationFn: dismissReport,
        onSuccess: () => queryClient.invalidateQueries({
            queryKey: ['admin', 'post-reports', user?.id]
        })
    });

    const removal = useMutation({
        mutationFn: removeReportedPost,
        onSuccess: async () => {
            await Promise.all([
                queryClient.invalidateQueries({
                    queryKey: ['admin', 'post-reports', user?.id]
                }),
                queryClient.invalidateQueries({ queryKey: ['posts'] }),
                queryClient.invalidateQueries({ queryKey: ['conversations'] }),
                queryClient.invalidateQueries({ queryKey: ['conversation'] })
            ]);
        }
    });

    const isUpdating = dismiss.isPending || removal.isPending

    const [searchParams, setSearchParams] = useSearchParams();

    const parsedPage = Number(searchParams.get('page') ?? 0);
    const page = Number.isSafeInteger(parsedPage) && parsedPage >= 0
        ? parsedPage : 0;

    const { data, isPending, isError, refetch } = useQuery({
        queryKey: ['admin', 'post-reports', user?.id, page],
        queryFn: () => getPendingReports(page),
        enabled: user?.role === 'ADMIN',
        retry: false,
    });

    useEffect(() => {
        if (!data || page === 0 || page < data.totalPages) return;

        // Recover when the requested page no longer exists.
        const lastPage = Math.max(0, data.totalPages - 1);

        setSearchParams(previous => {
            const next = new URLSearchParams(previous);

            if (lastPage === 0) {
                next.delete('page')
            } else {
                next.set('page', String(lastPage))
            }

            return next;
        },{replace:true});
    },[data , page ,setSearchParams]);

    function changePage(nextPage: number) {
        setSearchParams(previous => {
            const next = new URLSearchParams(previous)

            if (nextPage === 0) {
                next.delete('page')
            } else {
                next.set('page', String(nextPage))
            }

            return next
        });
    }

    return (
        <section className="paw-public-page paw-admin-reports-page">
            <div className="paw-admin-intro">
                <span className="paw-page-kicker">ΔΙΑΧΕΙΡΙΣΗ ΚΟΙΝΟΤΗΤΑΣ</span>
                <h1>Αναφορές αγγελιών.</h1>
                <p>Ένας καθαρός χώρος για εκείνα και τους ανθρώπους τους.</p>
            </div>

            {(dismiss.isError || removal.isError) && (
                <p role="alert" className="paw-admin-alert">
                    Η ενέργεια δεν ολοκληρώθηκε. Προσπάθησε ξανά.
                </p>
            )}

            {isPending ? (
                <div className="paw-admin-report-grid" aria-label="Φόρτωση αναφορών">
                    {Array.from({ length: 4 }).map((_, index) => (
                        <div className="paw-admin-report-card paw-admin-report-skeleton" role="status" key={index} />
                    ))}
                </div>
            ) : isError ? (
                <div className="paw-admin-state" role="alert">
                    <h2>Δεν φορτώθηκαν οι αναφορές.</h2>
                    <p>Δεν ήταν δυνατή η σύνδεση. Δοκίμασε ξανά σε λίγο.</p>
                    <button type="button" onClick={() => void refetch()}>Προσπάθησε ξανά</button>
                </div>
            ) : data.totalElements === 0 ? (
                <div className="paw-admin-state">
                    <h2>Όλα εντάξει, προς το παρόν.</h2>
                    <p>Δεν υπάρχουν αναφορές σε εκκρεμότητα.</p>
                </div>
            ) : (
                <>
                <div className="paw-admin-results">
                    {data.totalElements} {data.totalElements === 1 ? 'εκκρεμής αναφορά' : 'εκκρεμείς αναφορές'}
                </div>
                <div className="paw-admin-report-grid">
                    {data.content.map(report => (
                        <article
                            key={report.id}
                            className="paw-admin-report-card"
                        >
                            <div className="paw-admin-report-post">
                                <div>
                                    <h2>
                                        {report.postTitle ? (
                                            <Link to={`/posts/${report.reportedPostId}`}>
                                                {report.postTitle}
                                            </Link>
                                        ) : (
                                            `Διαγραμμένη αγγελία #${report.reportedPostId}`
                                        )}
                                    </h2>
                                    <time dateTime={report.createdAt}>
                                        {new Date(report.createdAt).toLocaleString('el-GR')}
                                    </time>
                                </div>
                            </div>

                            <span className="paw-admin-status">Σε εκκρεμότητα</span>
                            <h3>{reportReasons[report.reason]}</h3>
                            <p>{report.description || 'Δεν προστέθηκε περιγραφή.'}</p>

                            <div className="paw-admin-report-actions">
                                <button
                                    type="button"
                                    disabled={isUpdating}
                                    onClick={() => {
                                        removal.reset()
                                        dismiss.mutate(report.id)
                                    }}
                                >
                                    {dismiss.isPending && dismiss.variables === report.id
                                        ? 'Απόρριψη…'
                                        : 'Απόρριψη αναφοράς'}
                                </button>

                                <button
                                    type="button"
                                    disabled={isUpdating || report.postTitle === null}
                                    onClick={() => {
                                        const confirmed = window.confirm(
                                            'Να διαγραφεί οριστικά η αγγελία μαζί με τις συζητήσεις και τα μηνύματά της;',
                                        )

                                        if (!confirmed) return

                                        dismiss.reset()
                                        removal.mutate(report.id)
                                    }}
                                >
                                    {removal.isPending && removal.variables === report.id
                                        ? 'Διαγραφή…'
                                        : 'Διαγραφή αγγελίας'}
                                </button>
                            </div>
                        </article>
                    ))}
                </div>
                </>
            )}

            {data && data.totalPages > 1 && (
                <nav
                    aria-label="Σελίδες αναφορών"
                    className="paw-listings-pagination"
                >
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
        </section>
    )
}
