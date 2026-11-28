
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import type { PetPost } from '../../api/posts'

interface PostCardProps {
  post: PetPost
  variant?: 'default' | 'home' | 'listing' | 'management'
  managementActions?: ReactNode
}

export function PostCard({ post, variant = 'default', managementActions }: PostCardProps) {
  const isLost = post.type === 'LOST'

  const date = new Intl.DateTimeFormat('el-GR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(post.createdAt))

  const location = [post.area, post.city]
    .filter(Boolean)
    .join(', ')

  const species = {
    DOG: 'Σκύλος',
    CAT: 'Γάτα',
    OTHER: 'Άλλο ζώο',
  }[post.species]

  if (variant === 'home') {
    return (
      <article className="paw-home-pet-card">
        <Link to={`/posts/${post.id}`} aria-label={`Προβολή αγγελίας: ${post.title}`}>
          <div className="paw-home-pet-image">
            {post.imageUrl ? (
              <img src={post.imageUrl} alt={post.title} loading="lazy" />
            ) : (
              <div className="paw-home-pet-placeholder">Χωρίς φωτογραφία</div>
            )}
            <span className={`paw-home-status ${isLost ? 'is-lost' : 'is-found'}`}>
              {isLost ? 'Χάθηκε' : 'Βρέθηκε'}
            </span>
          </div>

          <div className="paw-home-pet-info">
            <div className="paw-home-pet-title">
              <h3>{post.title}</h3>
              <time dateTime={post.createdAt}>{date}</time>
            </div>
            <p>{species}</p>
            <span className="paw-home-pet-location">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {location || 'Δεν δηλώθηκε τοποθεσία'}
            </span>
          </div>
        </Link>
      </article>
    )
  }

  if (variant === 'listing' || variant === 'management') {
    return (
      <article className={`paw-listing-card${variant === 'management' ? ' paw-management-card' : ''}`}>
        <Link to={`/posts/${post.id}`} aria-label={`Προβολή αγγελίας: ${post.title}`}>
          <div className="paw-listing-card-image">
            {post.imageUrl ? (
              <img src={post.imageUrl} alt={post.title} loading="lazy" />
            ) : (
              <div className="paw-listing-card-placeholder">Χωρίς φωτογραφία</div>
            )}
            <span className={`paw-listing-badge ${isLost ? 'is-lost' : 'is-found'}`}>
              {isLost ? 'Χάθηκε' : 'Βρέθηκε'}
            </span>
          </div>

          <div className="paw-listing-card-info">
            <h2>{post.title}</h2>
            <p>{species} · {post.status === 'ACTIVE' ? 'Ενεργή αγγελία' : 'Ολοκληρώθηκε'}</p>
            <span className="paw-listing-card-location">
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z" />
                <circle cx="12" cy="10" r="2.5" />
              </svg>
              {location || 'Δεν δηλώθηκε τοποθεσία'}
            </span>
          </div>
        </Link>
        {variant === 'management' && managementActions && (
          <div className="paw-management-card-actions">{managementActions}</div>
        )}
      </article>
    )
  }

  return (
    <article className="group overflow-hidden rounded-lg border border-[#E5E7E2] bg-white">
      <Link to={`/posts/${post.id}`} className="block h-full">
        <div className="aspect-4/3 overflow-hidden bg-[#F3F5F3]">
          {post.imageUrl ? (
            <img
              src={post.imageUrl}
              alt={post.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-muted">
              Χωρίς φωτογραφία
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                isLost
                  ? 'bg-[#FCE9DB] text-[#89522E]'
                  : 'bg-[#E0EDE2] text-[#25533A]'
              }`}
            >
              {isLost ? 'Χάθηκε' : 'Βρέθηκε'}
            </span>

            <time
              dateTime={post.createdAt}
              className="text-xs text-[#798079]"
            >
              {date}
            </time>
          </div>

          <h3 className="mt-4 line-clamp-2 text-lg font-semibold text-[#253B2C]">
            {post.title}
          </h3>

          <p className="mt-2 truncate text-sm text-muted">
            {location}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-[#E5E7E2] pt-4">
            <span className="text-sm font-semibold text-forest">
              Δες την αγγελία
            </span>

            <span
              aria-hidden="true"
              className="text-lg text-forest transition-transform group-hover:translate-x-1"
            >
              ↗
            </span>
          </div>
        </div>
      </Link>
    </article>
  )
}
