import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router'
import { getConversations } from '../api/messages'
import { useAuth } from '../features/auth/hooks/useAuth'
import { MessagingPlaceholder } from '../components/messages/MessagingVisuals'

export function MessagesPage() {
  const { user } = useAuth()
  const [page, setPage] = useState(0)

  const conversations = useQuery({
    queryKey: ['conversations', user?.id, 'inbox', page],
    queryFn: () => getConversations(page),
    enabled: !!user,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const data = conversations.data

  return (
    <section className="paw-public-page paw-messages-page">
      <div className="paw-messages-intro">
        <div>
          <span className="paw-page-kicker">ΜΙΑ ΠΛΗΡΟΦΟΡΙΑ ΜΑΣ ΦΕΡΝΕΙ ΠΙΟ ΚΟΝΤΑ</span>
          <h1>Τα μηνύματά μου.</h1>
          <p>Συνέχισε τις συζητήσεις με τους ανθρώπους της κοινότητας.</p>
        </div>
      </div>

      {conversations.isPending ? (
        <div className="paw-conversation-list" aria-label="Φόρτωση συζητήσεων">
          {Array.from({ length: 3 }).map((_, index) => (
            <div className="paw-conversation-row paw-conversation-skeleton" role="status" key={index}>
              <span />
              <div><span /><span /></div>
            </div>
          ))}
        </div>
      ) : conversations.isError ? (
        <div className="paw-messaging-state" role="alert">
          <h2>Δεν φορτώθηκαν οι συζητήσεις.</h2>
          <p>Δεν ήταν δυνατή η σύνδεση. Δοκίμασε ξανά σε λίγο.</p>
          <button type="button" onClick={() => void conversations.refetch()}>Προσπάθησε ξανά</button>
        </div>
      ) : !data ? null : data.content.length === 0 ? (
        <div className="paw-messaging-state">
          <h2>Δεν υπάρχουν συνομιλίες.</h2>
          <p>Ξεκίνα από μια αγγελία για την οποία έχεις πληροφορίες.</p>
          <Link to="/posts">Δες τις αγγελίες</Link>
        </div>
      ) : (
        <ul className="paw-conversation-list">
          {data.content.map((conversation) => (
            <li key={conversation.id}>
              <Link
                to={`/messages/${conversation.id}`}
                className="paw-conversation-row"
              >
                <MessagingPlaceholder label="Δεν υπάρχει διαθέσιμη φωτογραφία αγγελίας" />
                <div className="paw-conversation-summary">
                  <h2>{conversation.otherUserName}</h2>
                  <p>Συζήτηση για την αγγελία</p>
                  <small>Σχετικά με: {conversation.postTitle}</small>
                </div>
                <span className="paw-conversation-arrow" aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {data && (!data.first || !data.last) && (
        <nav className="paw-inbox-pagination" aria-label="Σελίδες συνομιλιών">
          <button type="button" disabled={data.first} onClick={() => setPage(page - 1)}>
            ← <span>Προηγούμενη</span>
          </button>
          <span aria-current="page">Σελίδα {page + 1}</span>
          <button type="button" disabled={data.last} onClick={() => setPage(page + 1)}>
            <span>Επόμενη</span> →
          </button>
        </nav>
      )}
    </section>
  )
}
