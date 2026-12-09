interface MessageProps {
  message: string | null | undefined
}

export function ErrorBanner({ message }: MessageProps) {
  if (!message) {
    return null
  }

  return (
    <p className="admin-banner admin-banner--error" role="alert">
      {message}
    </p>
  )
}

export function SuccessBanner({ message }: MessageProps) {
  if (!message) {
    return null
  }

  return (
    <p className="admin-banner admin-banner--success" role="status">
      {message}
    </p>
  )
}

export function Loading() {
  return <p className="admin-loading">Chargement…</p>
}

export function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur inattendue est survenue.'
}
