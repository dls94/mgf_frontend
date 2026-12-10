import { useState } from 'react'

interface ConfirmButtonProps {
  label: string
  confirmLabel?: string
  question: string
  onConfirm: () => void | Promise<void>
  disabled?: boolean
  /** Infobulle, par exemple pour expliquer pourquoi le bouton est désactivé. */
  title?: string
}

/** Bouton de suppression en deux temps, sans fenêtre modale du navigateur. */
function ConfirmButton({
  label,
  confirmLabel = 'Confirmer',
  question,
  onConfirm,
  disabled,
  title,
}: ConfirmButtonProps) {
  const [asking, setAsking] = useState(false)
  const [busy, setBusy] = useState(false)

  if (!asking) {
    return (
      <button
        type="button"
        className="admin-button admin-button--danger"
        onClick={() => setAsking(true)}
        disabled={disabled}
        title={title}
      >
        {label}
      </button>
    )
  }

  return (
    <span className="admin-confirm" role="group" aria-label={question}>
      <span>{question}</span>
      <button
        type="button"
        className="admin-button admin-button--danger"
        disabled={busy}
        onClick={async () => {
          setBusy(true)
          try {
            await onConfirm()
          } finally {
            setBusy(false)
            setAsking(false)
          }
        }}
      >
        {confirmLabel}
      </button>
      <button type="button" className="admin-button" onClick={() => setAsking(false)}>
        Annuler
      </button>
    </span>
  )
}

export default ConfirmButton
