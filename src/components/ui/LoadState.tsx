import type { ReactNode } from 'react'

import './LoadState.css'

interface LoadStateProps {
  loading: boolean
  error: string | null
  isEmpty: boolean
  /** Phrase affichée quand il n'y a rien à montrer. */
  emptyMessage: string
  /** Phrase affichée aux visiteurs en cas d'échec (le détail technique reste en console). */
  errorMessage: string
  onRetry?: () => void
  children: ReactNode
}

/** Chargement, erreur, vide ou contenu : un seul endroit pour les quatre états. */
function LoadState({
  loading,
  error,
  isEmpty,
  emptyMessage,
  errorMessage,
  onRetry,
  children,
}: LoadStateProps) {
  if (loading) {
    return (
      <p className="load-state load-state--loading" role="status">
        <span className="load-state__dot" aria-hidden="true" />
        Chargement…
      </p>
    )
  }

  if (error) {
    return (
      <div className="load-state load-state--error" role="alert">
        <p>{errorMessage}</p>
        {onRetry && (
          <button type="button" className="load-state__retry" onClick={onRetry}>
            Réessayer
          </button>
        )}
      </div>
    )
  }

  if (isEmpty) {
    return <p className="load-state load-state--empty">{emptyMessage}</p>
  }

  return <>{children}</>
}

export default LoadState
