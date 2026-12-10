import type { User } from '../types/user'

/**
 * Règles d'affichage des droits d'administrateur (l'API les applique aussi) :
 * seul le propriétaire peut retirer les droits d'un administrateur, et le
 * compte propriétaire reste administrateur, actif et non supprimable.
 */

export const OWNER_ONLY_HINT = 'Seul le propriétaire peut retirer les droits d’un administrateur.'
export const OWNER_LOCKED_HINT = 'Le compte propriétaire reste administrateur et actif.'
export const OWNER_PRIVATE_HINT = 'Seul le propriétaire peut modifier son compte.'
export const SELF_HINT = 'Vous ne pouvez pas modifier vos propres droits.'

type Target = Pick<User, 'id' | 'role' | 'is_active' | 'is_owner'>

/** Raison pour laquelle on ne peut pas retirer les droits de ce compte, ou null. */
export function rightsLockReason(target: Target, actorId: string | undefined, actorIsOwner: boolean): string | null {
  if (target.is_owner) return OWNER_LOCKED_HINT
  if (target.id === actorId) return SELF_HINT
  if (target.role === 'ADMIN' && target.is_active && !actorIsOwner) return OWNER_ONLY_HINT
  return null
}

/** Raison pour laquelle on ne peut pas supprimer ce compte, ou null. */
export function deleteLockReason(target: Target, actorId: string | undefined, actorIsOwner: boolean): string | null {
  if (target.is_owner) return 'Le compte propriétaire ne peut pas être supprimé.'
  if (target.id === actorId) return 'Vous ne pouvez pas supprimer votre propre compte.'
  if (target.role === 'ADMIN' && !actorIsOwner) return OWNER_ONLY_HINT
  return null
}
