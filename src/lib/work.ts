import { type CollectionEntry, getCollection } from 'astro:content'

export type Project = CollectionEntry<'work'>

/** Every project, in the order they are shown. */
export const projects: Project[] = (await getCollection('work')).sort((a, b) => a.data.order - b.data.order)

/** The project in src/content/work/<slug>.yaml. */
export function project(slug: string): Project {
  const found = projects.find(({ id }) => id === slug)
  if (!found) throw new Error(`There is no src/content/work/${slug}.yaml`)
  return found
}
