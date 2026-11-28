import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getPosts } from '../../api/posts'
import { PostCard } from '../posts/PostCard'

export function LatestPostsSection() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['posts', 'latest'],
    queryFn: () =>
      getPosts({
        page: 0,
        size: 6,
        sortBy: 'createdAt',
        direction: 'desc',
      }),
    staleTime: 60_000,
  })

  return (
    <section
      id="listings"
      className="paw-home-wrap paw-home-listings"
      aria-labelledby="paw-home-listings-title"
    >
      <div className="paw-home-section-heading">
        <div>
          <span className="paw-home-mini-label">ΚΑΘΕ ΑΓΓΕΛΙΑ, ΜΙΑ ΕΛΠΙΔΑ</span>
          <h2 id="paw-home-listings-title">
            Μια ματιά μπορεί<br />
            να τα φέρει σπίτι.
          </h2>
        </div>
        <div className="paw-home-section-heading-side">
          <p>
            Δες ποια ζωάκια χρειάζονται τη βοήθειά σου.<br />
            Η επόμενη πληροφορία μπορεί να είναι η δική σου.
          </p>
          <Link to="/posts">Προβολή όλων των αγγελιών</Link>
        </div>
      </div>

      <div className="paw-home-listing-controls" aria-label="Κατηγορίες αγγελιών">
        <Link className="is-active" to="/posts">Όλα τα ζωάκια</Link>
        <Link to="/posts?type=LOST">Χάθηκαν</Link>
        <Link to="/posts?type=FOUND">Βρέθηκαν</Link>
        <Link className="paw-home-listing-search-link" to="/posts">
          Αναζήτηση και φίλτρα
          <span aria-hidden="true">↗</span>
        </Link>
      </div>

      {isPending ? (
        <div className="paw-home-pet-grid" aria-label="Φόρτωση πρόσφατων αγγελιών">
          {Array.from({ length: 6 }).map((_, index) => (
            <div className="paw-home-pet-skeleton" role="status" key={index}>
              <span className="paw-home-sr-only">Φόρτωση αγγελίας</span>
              <div />
              <p />
              <p />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="paw-home-listing-state" role="alert">
          <h3>Δεν φορτώθηκαν οι αγγελίες.</h3>
          <p>Δοκίμασε ξανά σε λίγο.</p>
          <button type="button" onClick={() => void refetch()}>Προσπάθησε ξανά</button>
        </div>
      ) : data.content.length === 0 ? (
        <div className="paw-home-listing-state">
          <h3>Δεν υπάρχουν ακόμη αγγελίες.</h3>
          <p>Μπορείς να είσαι ο πρώτος που θα μοιραστεί μια χρήσιμη πληροφορία.</p>
          <Link to="/posts/create">Δημιούργησε αγγελία</Link>
        </div>
      ) : (
        <>
          <div className="paw-home-listing-summary" aria-live="polite">
            <span>
              {data.totalElements === 1
                ? '1 αγγελία συνολικά'
                : `${data.totalElements} αγγελίες συνολικά`}
            </span>
            <span>Οι πιο πρόσφατες δημοσιεύσεις</span>
          </div>
          <div className="paw-home-pet-grid">
            {data.content.map((post) => (
              <PostCard key={post.id} post={post} variant="home" />
            ))}
          </div>
        </>
      )}

      <Link className="paw-home-button paw-home-listings-more" to="/posts">
        Δες περισσότερες αγγελίες
      </Link>
    </section>
  )
}
