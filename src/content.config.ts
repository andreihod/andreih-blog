import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const posts = defineCollection({
  loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: z.string().optional(),
    tags: z.array(z.string()).default([]),
    /** A word or phrase of the title to set in green italics. */
    emphasis: z.string().optional(),
    /** Seed for the dithered thumbnail; defaults to a hash of the slug. */
    seed: z.number().int().optional(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
