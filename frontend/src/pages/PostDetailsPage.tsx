import { useMutation, useQuery } from '@tanstack/react-query'
import { Link, useNavigate, useParams } from 'react-router'
import { getPost } from '../api/posts'
import { startConversation } from '../api/messages'
import { PostReportForm } from '../components/posts/PostReportForm'
import { useAuth } from '../features/auth/hooks/useAuth'

function LocationIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  )
}

function ChatIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />
    </svg>
  )
}

export function PostDetailsPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const postId = Number(id)
  const isValidId = Number.isSafeInteger(postId) && postId > 0

  const { data: post, isPending, isError } = useQuery({
    queryKey: ['posts', 'detail', postId],
    queryFn: () => getPost(postId),
    enabled: isValidId,
    staleTime: 60_000,
    retry: false,
  })
  const { user, isAuthenticated } = useAuth()
  const contact = useMutation({ mutationFn: startConversation })

  if (!isValidId) {
    return (
      <section className="paw-public-page paw-detail-page">
        <div className="paw-page-state" role="alert">
          <h1>Μη έγκυρη αγγελία.</h1>
          <Link to="/posts">Επιστροφή στις αγγελίες</Link>
        </div>
      </section>
    )
  }

  if (isPending) {
    return (
      <section className="paw-public-page paw-detail-page" aria-label="Φόρτωση αγγελίας">
        <div className="paw-detail-skeleton" role="status">
          <div />
          <div><span /><span /><span /><span /></div>
        </div>
      </section>
    )
  }

  if (isError || !post) {
    return (
      <section className="paw-public-page paw-detail-page">
        <div className="paw-page-state" role="alert">
          <h1>Η αγγελία δεν είναι διαθέσιμη.</h1>
          <Link to="/posts">Επιστροφή στις αγγελίες</Link>
        </div>
      </section>
    )
  }

  const date = new Intl.DateTimeFormat('el-GR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(post.createdAt))
  const speciesLabel = {
    DOG: 'Σκύλος',
    CAT: 'Γάτα',
    OTHER: 'Άλλο ζώο',
  }[post.species] ?? post.species
  const location = [post.area, post.city].filter(Boolean).join(', ')
  const isOwner = Boolean(isAuthenticated && user && user.id === post.userId)
  const canContact = Boolean(isAuthenticated && user && !isOwner && post.status === 'ACTIVE')

  return (
    <section className="paw-public-page paw-detail-page">
      <Link className="paw-detail-back" to="/posts">← Όλες οι αγγελίες</Link>

      <div className="paw-page-intro paw-detail-intro">
        <p className="paw-detail-intro-title">Λεπτομέρειες αγγελίας</p>
      </div>

      <div className="paw-detail-layout">
        <div className="paw-detail-photo">
          {post.imageUrl ? (
            <img src={post.imageUrl} alt={post.title} />
          ) : (
            <span>Χωρίς φωτογραφία</span>
          )}
        </div>

        <article className="paw-detail-info">
          <span className="paw-page-kicker">ΣΤΟΙΧΕΙΑ ΑΓΓΕΛΙΑΣ</span>
          <div className="paw-detail-badges">
            <span className={post.type === 'FOUND' ? 'is-found' : ''}>
              {post.type === 'LOST' ? 'Χάθηκε' : 'Βρέθηκε'}
            </span>
            <span>{post.status === 'ACTIVE' ? 'Ενεργή αγγελία' : 'Ολοκληρώθηκε'}</span>
          </div>

          <h1>{post.title}</h1>
          <p className="paw-detail-location"><LocationIcon />{location || 'Δεν δηλώθηκε τοποθεσία'}</p>

          <dl className="paw-detail-facts">
            <div><dt>Είδος ζώου</dt><dd>{speciesLabel}</dd></div>
            <div><dt>Δημοσιεύτηκε</dt><dd>{date}</dd></div>
            <div><dt>Πόλη</dt><dd>{post.city}</dd></div>
            <div><dt>Περιοχή</dt><dd>{post.area || 'Δεν δηλώθηκε'}</dd></div>
          </dl>

          <div className="paw-detail-description">
            <h2>Περιγραφή</h2>
            <p>{post.description}</p>
          </div>

          <div className="paw-detail-author">
            <span>{post.userName?.trim().charAt(0).toLocaleUpperCase('el-GR') || 'Π'}</span>
            <div><strong>{post.userName}</strong><small>Δημιουργός αγγελίας</small></div>
          </div>

          {(isOwner || canContact) && (
            <div className="paw-detail-actions">
              {isOwner ? (
                <Link className="paw-page-button" to={`/posts/${post.id}/edit`}>
                  Επεξεργασία αγγελίας
                </Link>
              ) : (
                <button
                  className="paw-page-button"
                  type="button"
                  disabled={contact.isPending}
                  onClick={() => contact.mutate(postId, {
                    onSuccess: conversation => navigate(`/messages/${conversation.id}`),
                  })}
                >
                  <ChatIcon />
                  {contact.isPending ? 'Άνοιγμα συζήτησης…' : 'Επικοινωνία'}
                </button>
              )}
            </div>
          )}

          {contact.isError && (
            <p className="paw-detail-error" role="alert">
              Δεν ήταν δυνατό το άνοιγμα της συζήτησης. Προσπάθησε ξανά.
            </p>
          )}

          {isAuthenticated && <PostReportForm key={post.id} postId={post.id} />}
        </article>
      </div>
    </section>
  )
}
