import { useState } from 'react'
import type { FormEvent } from 'react'

import { releasesApi } from '../../../services/api/admin'
import type { Release, Track } from '../../../types/release'
import { ErrorBanner, SuccessBanner } from '../../components/Feedback'
import { errorMessage } from '../../../utils/errors'
import { emptyToNull, formatDuration, parseDuration } from '../../validation'

interface TrackRow {
  key: number
  title: string
  duration: string
  isrc: string
}

interface RowErrors {
  title?: string
  duration?: string
}

let nextKey = 0

function toRow(track: Track): TrackRow {
  nextKey += 1
  return {
    key: nextKey,
    title: track.title,
    duration: formatDuration(track.duration_seconds),
    isrc: track.isrc ?? '',
  }
}

interface TracksEditorProps {
  release: Release
  onSaved: (release: Release) => void
}

/** Liste des morceaux d'une sortie : ajout, retrait, ordre, puis enregistrement. */
function TracksEditor({ release, onSaved }: TracksEditorProps) {
  const [rows, setRows] = useState<TrackRow[]>(() => (release.tracks ?? []).map(toRow))
  const [errors, setErrors] = useState<Record<number, RowErrors>>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const update = (key: number, field: keyof Omit<TrackRow, 'key'>, value: string) =>
    setRows(rows.map((row) => (row.key === key ? { ...row, [field]: value } : row)))

  const move = (index: number, offset: number) => {
    const next = [...rows]
    const [row] = next.splice(index, 1)
    next.splice(index + offset, 0, row)
    setRows(next)
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setApiError(null)
    setSuccess(null)

    const nextErrors: Record<number, RowErrors> = {}
    for (const row of rows) {
      const rowErrors: RowErrors = {}
      if (!row.title.trim()) rowErrors.title = 'Titre obligatoire.'
      if (parseDuration(row.duration) === null) rowErrors.duration = 'Durée invalide (ex. 3:25).'
      if (rowErrors.title || rowErrors.duration) nextErrors[row.key] = rowErrors
    }
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSaving(true)
    try {
      const saved = await releasesApi.replaceTracks(
        release.id,
        rows.map((row) => ({
          title: row.title.trim(),
          duration_seconds: parseDuration(row.duration)!,
          isrc: emptyToNull(row.isrc),
        })),
      )
      setRows((saved.tracks ?? []).map(toRow))
      setErrors({})
      setSuccess('Morceaux enregistrés.')
      onSaved(saved)
    } catch (err) {
      setApiError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form className="admin-panel" onSubmit={handleSubmit} noValidate>
      <h2>Morceaux</h2>
      <ErrorBanner message={apiError} />
      <SuccessBanner message={success} />

      {rows.length === 0 ? (
        <p className="admin-muted">Aucun morceau. Ajoutez-en au moins un pour pouvoir publier.</p>
      ) : (
        <table className="admin-table admin-table--compact">
          <thead>
            <tr>
              <th scope="col">N°</th>
              <th scope="col">Titre</th>
              <th scope="col">Durée</th>
              <th scope="col">ISRC</th>
              <th scope="col">
                <span className="visually-hidden">Actions</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const n = index + 1
              const rowErrors = errors[row.key] ?? {}
              return (
                <tr key={row.key}>
                  <td>{n}</td>
                  <td>
                    <input
                      aria-label={`Titre du morceau ${n}`}
                      aria-invalid={rowErrors.title ? true : undefined}
                      value={row.title}
                      onChange={(e) => update(row.key, 'title', e.target.value)}
                    />
                    {rowErrors.title && <p className="admin-field__error">{rowErrors.title}</p>}
                  </td>
                  <td>
                    <input
                      aria-label={`Durée du morceau ${n}`}
                      aria-invalid={rowErrors.duration ? true : undefined}
                      placeholder="3:25"
                      size={6}
                      value={row.duration}
                      onChange={(e) => update(row.key, 'duration', e.target.value)}
                    />
                    {rowErrors.duration && <p className="admin-field__error">{rowErrors.duration}</p>}
                  </td>
                  <td>
                    <input
                      aria-label={`ISRC du morceau ${n}`}
                      size={14}
                      value={row.isrc}
                      onChange={(e) => update(row.key, 'isrc', e.target.value)}
                    />
                  </td>
                  <td className="admin-table__actions">
                    <button
                      type="button"
                      className="admin-button admin-button--icon"
                      aria-label={`Monter le morceau ${n}`}
                      disabled={index === 0}
                      onClick={() => move(index, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      className="admin-button admin-button--icon"
                      aria-label={`Descendre le morceau ${n}`}
                      disabled={index === rows.length - 1}
                      onClick={() => move(index, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      className="admin-button admin-button--icon"
                      aria-label={`Retirer le morceau ${n}`}
                      onClick={() => setRows(rows.filter((r) => r.key !== row.key))}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      )}

      <div className="admin-form__actions">
        <button
          type="button"
          className="admin-button"
          onClick={() => {
            nextKey += 1
            setRows([...rows, { key: nextKey, title: '', duration: '', isrc: '' }])
          }}
        >
          Ajouter un morceau
        </button>
        <button type="submit" className="admin-button admin-button--primary" disabled={saving}>
          Enregistrer les morceaux
        </button>
      </div>
    </form>
  )
}

export default TracksEditor
