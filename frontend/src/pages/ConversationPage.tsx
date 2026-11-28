import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
  type UIEvent,
} from 'react'
import { Link, useParams } from 'react-router'
import { getConversation, getMessages, sendMessage } from '../api/messages'
import { useAuth } from '../features/auth/hooks/useAuth'
import { MessagingPlaceholder } from '../components/messages/MessagingVisuals'

const messageTimeFormatter = new Intl.DateTimeFormat('el-GR', {
  hour: '2-digit',
  minute: '2-digit',
})

function formatMessageTime(createdAt: string) {
  const date = new Date(createdAt)
  return Number.isNaN(date.getTime()) ? '' : messageTimeFormatter.format(date)
}

export function ConversationPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const conversationId = Number(id)
  const userId = user?.id
  const isValidId = Number.isSafeInteger(conversationId) && conversationId > 0

  const [draft, setDraft] = useState('')
  const queryClient = useQueryClient()

  const viewportRef = useRef<HTMLDivElement>(null)
  const followLatest = useRef(true)
  const previousLayout = useRef<{
    conversationId: number
    userId: number | undefined
    pages: number
    height: number
  } | null>(null)

  const conversation = useQuery({
    queryKey: ['conversation', userId, 'detail', conversationId],
    queryFn: () => getConversation(conversationId),
    enabled: isValidId && !!user,
    retry: false,
  })

  const messagesKey = [
    'conversations',
    userId,
    'messages',
    conversationId,
    'infinite',
  ] as const

  const messages = useInfiniteQuery({
    queryKey: messagesKey,
    queryFn: ({ pageParam }) => getMessages(conversationId, pageParam),
    initialPageParam: 0,
    getNextPageParam: (lastPage) =>
      lastPage.last ? undefined : lastPage.page + 1,
    enabled: isValidId && !!user && conversation.isSuccess,
    retry: false,
    refetchInterval: 10_000,
    refetchIntervalInBackground: false,
  })

  const history = Array.from(
    new Map(
      (messages.data?.pages.flatMap((page) => page.content) ?? []).map(
        (message) => [message.id, message] as const,
      ),
    ).values(),
  ).reverse()

  useLayoutEffect(() => {
    const viewport = viewportRef.current

    if (!viewport || !messages.data) {
      previousLayout.current = null
      return
    }

    const pages = messages.data.pages.length
    const previous = previousLayout.current

    if (
      !previous ||
      previous.conversationId !== conversationId ||
      previous.userId !== userId
    ) {
      viewport.scrollTop = viewport.scrollHeight
      followLatest.current = true
    } else if (pages > previous.pages) {
      // Keep the visible messages in place when older messages are prepended.
      viewport.scrollTop += viewport.scrollHeight - previous.height
    } else if (followLatest.current) {
      viewport.scrollTop = viewport.scrollHeight
    }

    previousLayout.current = {
      conversationId,
      userId,
      pages,
      height: viewport.scrollHeight,
    }
  }, [messages.data, conversationId, userId, conversation.isSuccess])

  const send = useMutation({
    mutationFn: (body: string) => sendMessage(conversationId, body),
    onSuccess: async () => {
      setDraft('')
      followLatest.current = true

      await queryClient.invalidateQueries({
        queryKey: messagesKey,
        exact: true,
      })
    },
  })

  function handleHistoryScroll(event: UIEvent<HTMLDivElement>) {
    const { scrollTop, scrollHeight, clientHeight } = event.currentTarget

    followLatest.current = scrollHeight - scrollTop - clientHeight <= 48

    if (scrollTop <= 80 && messages.hasNextPage && !messages.isFetching) {
      void messages.fetchNextPage({ cancelRefetch: false })
    }
  }

  function handleSend(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const body = draft.trim()
    if (!body || send.isPending) return

    send.mutate(body)
  }

  if (!isValidId) {
    return <div className="paw-public-page paw-messaging-state"><h1>Μη έγκυρη συζήτηση.</h1></div>
  }
  if (conversation.isPending) {
    return (
      <div className="paw-public-page paw-conversation-page" aria-label="Φόρτωση συζήτησης">
        <div className="paw-chat-layout">
          <div className="paw-chat-context paw-chat-skeleton" />
          <div className="paw-chat-window paw-chat-skeleton" />
        </div>
      </div>
    )
  }
  if (conversation.isError) {
    return (
      <div className="paw-public-page paw-messaging-state">
        <h1>Η συζήτηση δεν είναι διαθέσιμη.</h1>
        <p>Μπορεί να μην υπάρχει ή να μην έχεις πρόσβαση σε αυτή.</p>
        <Link to="/messages">Όλες οι συζητήσεις</Link>
      </div>
    )
  }

  const participantInitial = conversation.data.otherUserName.trim().charAt(0).toLocaleUpperCase('el-GR') || '•'

  return (
    <section className="paw-public-page paw-conversation-page">
      <Link to="/messages" className="paw-chat-back">← Όλες οι συζητήσεις</Link>

      <div className="paw-chat-layout">
        <aside className="paw-chat-context">
          <MessagingPlaceholder label="Δεν υπάρχει διαθέσιμη φωτογραφία αγγελίας" className="is-large" />
          <span className="paw-page-kicker">ΣΧΕΤΙΚΑ ΜΕ ΤΗΝ ΑΓΓΕΛΙΑ</span>
          <h1>{conversation.data.postTitle}</h1>
          <Link to={`/posts/${conversation.data.postId}`}>Δες την αγγελία</Link>
        </aside>

        <section className="paw-chat-window" aria-labelledby="paw-chat-heading">
          <header className="paw-chat-heading">
            <span className="paw-chat-avatar" aria-hidden="true">{participantInitial}</span>
            <div>
              <h2 id="paw-chat-heading">{conversation.data.otherUserName}</h2>
              <small>Σχετικά με την αγγελία «{conversation.data.postTitle}»</small>
            </div>
          </header>

          <div
            ref={viewportRef}
            onScroll={handleHistoryScroll}
            tabIndex={0}
            role="log"
            aria-label="Ιστορικό μηνυμάτων"
            aria-live="polite"
            className="paw-chat-messages"
          >
            {messages.isFetchingNextPage && (
              <p className="paw-chat-history-status" role="status">Φόρτωση παλαιότερων μηνυμάτων…</p>
            )}
            {!messages.isFetchingNextPage && messages.hasNextPage && (
              <p className="paw-chat-history-status">Κύλησε προς τα πάνω για παλαιότερα μηνύματα</p>
            )}
            {messages.isPending ? (
              <p className="paw-chat-empty" role="status">Φόρτωση μηνυμάτων…</p>
            ) : messages.isError && !messages.data ? (
              <p className="paw-chat-empty" role="alert">Δεν ήταν δυνατή η φόρτωση των μηνυμάτων.</p>
            ) : history.length === 0 ? (
              <p className="paw-chat-empty">Δεν υπάρχουν ακόμη μηνύματα.</p>
            ) : (
              history.map((message) => {
                const sentAt = formatMessageTime(message.createdAt)
                const isMine = message.senderId === userId

                return (
                  <article
                    key={message.id}
                    data-message-id={message.id}
                    className={`paw-chat-message${isMine ? ' is-mine' : ''}`}
                  >
                    <p className="paw-chat-sender">{message.senderName}</p>
                    <p>{message.body}</p>
                    {sentAt && <time dateTime={message.createdAt}>{sentAt}{isMine ? ' · Εσύ' : ''}</time>}
                  </article>
                )
              })
            )}
          </div>

          <form onSubmit={handleSend} className="paw-chat-compose">
            <label htmlFor="message-body" className="paw-home-sr-only">Το μήνυμά σου</label>
            <textarea
              id="message-body"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              maxLength={2000}
              disabled={send.isPending}
              rows={2}
              placeholder="Γράψε το μήνυμά σου…"
            />
            <button type="submit" disabled={!draft.trim() || send.isPending}>
              {send.isPending ? 'Αποστολή…' : 'Αποστολή'}
            </button>
            {send.isError && (
              <p role="alert">Το μήνυμα δεν στάλθηκε. Προσπάθησε ξανά.</p>
            )}
          </form>
        </section>
      </div>
    </section>
  )
}
