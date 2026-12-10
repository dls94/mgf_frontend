import type { UserRole } from './auth'

export interface User {
  id: string
  email: string
  role: UserRole
  artist_id: string | null
  is_active: boolean
  is_owner: boolean
}
