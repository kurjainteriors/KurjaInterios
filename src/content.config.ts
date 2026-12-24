import { glob } from 'astro/loaders';
import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';

const percent = z.number().min(0).max(100);
/** The name of a photo in the same folder, such as "kitchen.webp". */
const photoFile = z.string().regex(/^[\w-]+\.webp$/, 'Use the name of a .webp photo in the same folder');

/**
 * One folder per project in src/content/projects/<slug>/, holding index.yaml and its photos.
 * The folder name is the page address: /portfolio/<slug>
 */
const projects = defineCollection({
  loader: glob({ pattern: '*/index.yaml', base: './src/content/projects', generateId: ({ entry }) => entry.split('/')[0]! }),
  schema: ({ image }) =>
    z.object({
      name: z.string().min(1),
      type: z.enum(['home', 'workplace']),
      order: z.number().int().positive(),
      headline: z.string().min(1).max(60),
      summary: z.string().min(1).max(220),
      /** Shown on the live site only once `confirmed` is true. */
      facts: z
        .object({
          confirmed: z.boolean(),
          area: z.number().int().positive(),
          location: z.string().min(1),
          kind: z.string().min(1),
          year: z.number().int().min(2000).max(2100),
        })
        .optional(),
      rooms: z.string().min(1).max(60).optional(),
      look: z.string().min(1).max(60).optional(),
      photos: z
        .array(
          z.object({
            src: image(),
            caption: z.string().min(1),
            /** The part to keep when the photo is cropped: 0 is the left edge, 100 the right. */
            focus: percent.multipleOf(5).optional(),
          }),
        )
        .min(1),
      highlights: z.array(photoFile).max(2).optional(),
      samples: z.array(z.object({ photo: photoFile, x: percent, y: percent, width: z.number().positive().max(100), name: z.string().min(1).max(24) })).length(4).optional(),
    }),
});

export const collections = { projects };
