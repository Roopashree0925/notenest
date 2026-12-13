export default function EmptyState({ title, message, children }) {
  return (
    <div className="empty">
      <svg width="120" height="96" viewBox="0 0 120 96" aria-hidden="true">
        <rect x="14" y="14" width="56" height="68" rx="8" fill="#ffd9c2" transform="rotate(-8 42 48)" />
        <rect x="46" y="10" width="58" height="72" rx="8" fill="#ddd6ff" transform="rotate(6 75 46)" />
        <path d="M60 32h30M59 44h30M58 56h18" stroke="#6d5bd0" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <h3>{title}</h3>
      <p className="muted">{message}</p>
      {children}
    </div>
  );
}
