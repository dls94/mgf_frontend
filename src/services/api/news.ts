import type { News } from '../../types/news'
import { apiGet } from './client'

/** Actualités publiées du label, pour la vitrine. */
export function getPublishedNews(): Promise<News[]> {
  return apiGet<News[]>('/news')
}
