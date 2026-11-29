import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router'
import { getPosts, type PostFilters } from '../api/posts'
import { PostCard } from '../components/posts/PostCard'
import { PostsFilters } from '../components/posts/PostsFilters'

function PawMark() {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true">
      <ellipse cx="9" cy="9" rx="3.5" ry="5" transform="rotate(-25 9 9)" />
      <ellipse cx="17" cy="6" rx="3.5" ry="5" />
      <ellipse cx="25" cy="11" rx="3.5" ry="5" transform="rotate(25 25 11)" />
      <ellipse cx="4" cy="17" rx="3" ry="4" transform="rotate(-25 4 17)" />
      <path d="M9 23c0-6 5-12 9-10s11 10 9 14-6 0-10 0-8 1-8-4" />
    </svg>
  )
}

function visiblePages(currentPage: number, totalPages: number) {
  if (totalPages <= 5) return Array.from({ length: totalPages }, (_, index) => index)

  const start = Math.min(Math.max(currentPage - 2, 0), totalPages - 5)
  return Array.from({ length: 5 }, (_, index) => start + index)
}

export function PostsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const type = searchParams.get('type')
  const species = searchParams.get('species')
  const city = searchParams.get('city')?.trim() || undefined
  const pageParam = searchParams.get('page')
  const parsedPage = Number(pageParam ?? '0')
  const search = searchParams.get('search')?.trim() || undefined

  const page = Number.isSafeInteger(parsedPage) && parsedPage >= 0 ? parsedPage : 0
  const validType = type === 'LOST' || type === 'FOUND' ? type : undefined
  const validSpecies = species === 'DOG' || species === 'CAT' || species === 'OTHER'
    ? species
    : undefined
  const pageTitle = validType === 'LOST'
    ? 'Χαμένα κατοικίδια'
    : validType === 'FOUND'
      ? 'Βρεθέντα κατοικίδια'
      : 'Αγγελίες κατοικιδίων'

  const filters: PostFilters = {
    type: validType,
    species: validSpecies,
    city,
    search,
    page,
    size: 12,
    sortBy: 'createdAt',
    direction: 'desc',
  }

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['posts', 'all', filters],
    queryFn: () => getPosts(filters),
    staleTime: 60_000,
  })

  function changePage(nextPage: number) {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous)
      if (nextPage === 0) next.delete('page')
      else next.set('page', String(nextPage))
      return next
    })

    document.querySelector('.paw-listings-results')?.scrollIntoView({ block: 'start' })
  }

  return (
    <section className="paw-public-page paw-listings-page">
      <div className="paw-page-intro">
        <div>
          <span className="paw-page-kicker">ΒΡΕΣ. ΜΟΙΡΑΣΟΥ. ΒΟΗΘΗΣΕ.</span>
          <h1>{pageTitle}</h1>
          <p>
            Κάθε πληροφορία μετράει. Αναζήτησε τις αγγελίες που μπορούν να κάνουν τη διαφορά.
          </p>
        </div>
        <span className="paw-page-intro-mark"><PawMark /></span>
      </div>

      <PostsFilters />

      <div className="paw-listings-results">
        <p aria-live="polite">
          {data
            ? `${data.totalElements} ${data.totalElements === 1 ? 'αγγελία' : 'αγγελίες'}`
            : 'Φόρτωση αγγελιών…'}
        </p>
        <span>Νεότερες πρώτα</span>
      </div>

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
          <h2>Δεν φορτώθηκαν οι αγγελίες.</h2>
          <p>Δεν ήταν δυνατή η σύνδεση. Δοκίμασε ξανά σε λίγο.</p>
          <button type="button" onClick={() => void refetch()}>Προσπάθησε ξανά</button>
        </div>
      ) : data.content.length === 0 ? (
        <div className="paw-page-state">
          <h2>Δεν βρέθηκαν αγγελίες.</h2>
          <p>Δοκίμασε άλλη περιοχή ή άλλαξε τα φίλτρα.</p>
        </div>
      ) : (
        <div className="paw-listing-grid">
          {data.content.map(post => (
            <PostCard key={post.id} post={post} variant="listing" />
          ))}
        </div>
      )}

      {data && data.totalPages > 1 && (
        <nav className="paw-listings-pagination" aria-label="Σελίδες αγγελιών">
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
