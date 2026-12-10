import { MOMENTS_PAGE_SLUG } from '../../config/moments'
import type { Moment, SitePage } from '../../types/moment'
import { ApiError, apiGet } from './client'

/** Passages Magnify Moment publiés, du plus récent au plus ancien. */
export function getPublishedMoments(): Promise<Moment[]> {
  return apiGet<Moment[]>('/moments')
}

/** Présentation du projet ; null tant qu'elle n'a pas été saisie. */
export async function getMomentsPage(): Promise<SitePage | null> {
  try {
    return await apiGet<SitePage>(`/pages/${MOMENTS_PAGE_SLUG}`)
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null
    throw err
  }
}
