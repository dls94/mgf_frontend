import type { Moment } from '../types/moment'

const publishedTime = (moment: Moment) => Date.parse(moment.published_at ?? moment.created_at)

/**
 * Dernier passage mis en ligne. L'API trie par date de passage, facultative
 * (les passages sans date arrivent en dernier) : on se fie à la publication.
 */
export function latestPublished(moments: Moment[]): Moment | null {
  return moments.reduce<Moment | null>(
    (latest, moment) =>
      latest && publishedTime(latest) >= publishedTime(moment) ? latest : moment,
    null,
  )
}
