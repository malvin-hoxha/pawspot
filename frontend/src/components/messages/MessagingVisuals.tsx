interface MessagingPlaceholderProps {
  label: string
  className?: string
}

export function MessagingPlaceholder({ label, className = '' }: MessagingPlaceholderProps) {
  return (
    <span
      className={`paw-messaging-placeholder${className ? ` ${className}` : ''}`}
      role="img"
      aria-label={label}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <ellipse cx="9" cy="9" rx="3.5" ry="5" transform="rotate(-25 9 9)" />
        <ellipse cx="17" cy="6" rx="3.5" ry="5" />
        <ellipse cx="25" cy="11" rx="3.5" ry="5" transform="rotate(25 25 11)" />
        <ellipse cx="4" cy="17" rx="3" ry="4" transform="rotate(-25 4 17)" />
        <path d="M9 23c0-6 5-12 9-10s11 10 9 14-6 0-10 0-8 1-8-4" />
      </svg>
    </span>
  )
}
