import { AlertCircle, CheckCircle2, LoaderCircle, Star, X } from 'lucide-react'

export function LoadingSpinner({ label = 'Loading...' }) {
  return <div className="loading-state"><LoaderCircle className="spinner" size={22} /> <span>{label}</span></div>
}

export function EmptyState({ title, text, action }) {
  return <div className="empty-state"><div className="empty-icon"><AlertCircle size={22} /></div><h3>{title}</h3>{text && <p>{text}</p>}{action}</div>
}

export function Toast({ toast, onClose }) {
  if (!toast) return null
  const Success = toast.type === 'success'
  return (
    <div className={`toast ${Success ? 'toast-success' : 'toast-error'}`} role="status">
      {Success ? <CheckCircle2 size={20} /> : <AlertCircle size={20} />}
      <span>{toast.message}</span>
      <button type="button" aria-label="Dismiss notification" onClick={onClose}><X size={16} /></button>
    </div>
  )
}

export function RatingStars({ value = 0, onChange, size = 20, interactive = true, label }) {
  return (
    <div className="rating-stars" aria-label={label || `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          type="button"
          key={star}
          disabled={!interactive}
          className={star <= value ? 'star active' : 'star'}
          onClick={() => interactive && onChange?.(star)}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
        >
          <Star size={size} fill={star <= value ? 'currentColor' : 'none'} strokeWidth={1.8} />
        </button>
      ))}
    </div>
  )
}

export function Pagination({ pagination, onPageChange }) {
  if (!pagination) return null
  const { page, totalPages } = pagination
  if (totalPages <= 1) return null
  return (
    <div className="pagination">
      <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>Previous</button>
      <span>Page {page} of {totalPages}</span>
      <button type="button" disabled={page >= totalPages} onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  )
}
