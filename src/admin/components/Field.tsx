import { cloneElement, useId } from 'react'
import type { ReactElement } from 'react'

interface FieldProps {
  label: string
  error?: string
  hint?: string
  children: ReactElement<{ id?: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string }>
}

/** Libellé + champ + message d'erreur, reliés pour l'accessibilité. */
function Field({ label, error, hint, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`

  return (
    <div className={`admin-field${error ? ' admin-field--error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': error || hint ? messageId : undefined,
      })}
      {error ? (
        <p className="admin-field__error" id={messageId}>
          {error}
        </p>
      ) : (
        hint && (
          <p className="admin-field__hint" id={messageId}>
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export default Field
