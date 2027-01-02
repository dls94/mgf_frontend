import type { UserRole } from '../types/auth'

/** Rôles qui ouvrent le back-office. L'éditeur n'y gère que le contenu du site. */
export const BACK_OFFICE_ROLES: UserRole[] = ['ADMIN', 'EDITOR']

export function canAccessBackOffice(role: UserRole | undefined): boolean {
  return role !== undefined && BACK_OFFICE_ROLES.includes(role)
}
