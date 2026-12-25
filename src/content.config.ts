import { defineCollection } from 'astro:content'
import { glob } from 'astro/loaders'
import { z } from 'astro/zod'

/** A heading, and text where a line break starts a new paragraph. */
const chapter = z.strictObject({ heading: z.string(), text: z.string() })

/** One file per project in content/work. The file name is the address: sonari.yaml is /work/sonari. */
const work = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/work' }),
  schema: z.strictObject({
    order: z.number(),
    title: z.string(),
    /** For search engines, when the title on the page is a shorter name. */
    fullTitle: z.string().optional(),
    year: z.number(),
    role: z.string(),
    github: z.url().optional(),
    /** Shown after the year. */
    status: z.string().optional(),
    stack: z.array(z.string()),
    summary: z.string(),
    home: z.strictObject({
      station: z.string().optional(),
      lead: z.string(),
      text: z.string(),
      meta: z.string(),
    }),
    story: z.strictObject({
      context: chapter,
      role: chapter,
      problem: chapter,
      approach: chapter,
      result: chapter,
    }),
  }),
})

export const collections = { work }
