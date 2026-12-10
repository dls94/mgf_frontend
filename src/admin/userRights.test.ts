import { describe, expect, it } from 'vitest'

import { OWNER_LOCKED_HINT, OWNER_ONLY_HINT, SELF_HINT, deleteLockReason, rightsLockReason } from './userRights'

const admin = { id: 'a', role: 'ADMIN' as const, is_active: true, is_owner: false }
const artist = { id: 'b', role: 'ARTIST' as const, is_active: true, is_owner: false }
const owner = { id: 'o', role: 'ADMIN' as const, is_active: true, is_owner: true }

describe('rightsLockReason', () => {
  it('protège le compte propriétaire, même pour lui-même', () => {
    expect(rightsLockReason(owner, 'o', true)).toBe(OWNER_LOCKED_HINT)
  })

  it('empêche de modifier ses propres droits', () => {
    expect(rightsLockReason(admin, 'a', false)).toBe(SELF_HINT)
  })

  it('réserve au propriétaire le retrait des droits d’un admin', () => {
    expect(rightsLockReason(admin, 'x', false)).toBe(OWNER_ONLY_HINT)
    expect(rightsLockReason(admin, 'o', true)).toBeNull()
  })

  it('laisse tout admin gérer les comptes artistes et réactiver un admin', () => {
    expect(rightsLockReason(artist, 'x', false)).toBeNull()
    expect(rightsLockReason({ ...admin, is_active: false }, 'x', false)).toBeNull()
  })
})

describe('deleteLockReason', () => {
  it('interdit de supprimer le propriétaire ou soi-même', () => {
    expect(deleteLockReason(owner, 'o', true)).not.toBeNull()
    expect(deleteLockReason(admin, 'a', false)).not.toBeNull()
  })

  it('réserve au propriétaire la suppression d’un admin', () => {
    expect(deleteLockReason(admin, 'x', false)).toBe(OWNER_ONLY_HINT)
    expect(deleteLockReason(admin, 'o', true)).toBeNull()
    expect(deleteLockReason(artist, 'x', false)).toBeNull()
  })
})
