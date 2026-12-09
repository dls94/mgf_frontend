import type { Release } from '../../types/release'
import { apiGet } from './client'

export function getReleases(): Promise<Release[]> {
  return apiGet<Release[]>('/releases')
}

/** Sortie « à la une » de la vitrine, ou null s'il n'y en a pas. */
export function getFeaturedRelease(): Promise<Release | null> {
  return apiGet<Release | null>('/releases/featured')
}
