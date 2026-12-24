/** Material samples: small pieces cut from a project's own photos while the site is built. */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { CollectionEntry } from 'astro:content';
import sharp from 'sharp';
import { photo } from './projects';

type Cut = NonNullable<CollectionEntry<'projects'>['data']['samples']>[number];
export interface Sample {
  url: string;
  name: string;
  /** The photo it came from, and where in that photo, in percent. */
  photo: ImageMetadata;
  x: number;
  y: number;
}
export const SAMPLE = { width: 240, height: 300 } as const;

const path = (project: string, file: string): string => join(process.cwd(), 'src/content/projects', project, file);

/** A changed photo or position gives a new file name, so browsers can keep samples for good. */
async function fileName(project: string, cut: Cut): Promise<string> {
  const hash = createHash('sha256').update(await readFile(path(project, cut.photo))).update(JSON.stringify([cut.x, cut.y, cut.width, SAMPLE]));
  return `${project}-${hash.digest('hex').slice(0, 12)}`;
}

export async function getSamples({ id, data }: CollectionEntry<'projects'>): Promise<Sample[]> {
  return Promise.all(
    (data.samples ?? []).map(async (cut) => ({
      url: `/samples/${await fileName(id, cut)}.webp`,
      name: cut.name,
      photo: photo(`${id}/${cut.photo.replace(/\.webp$/, '')}`),
      x: cut.x,
      y: cut.y,
    })),
  );
}

/** Picks samples from different projects by name, for pages that are not about one project. */
export async function pickSamples(projects: CollectionEntry<'projects'>[], picks: readonly (readonly [project: string, name: string])[]): Promise<Sample[]> {
  return Promise.all(
    picks.map(async ([id, name]) => {
      const project = projects.find((p) => p.id === id);
      const sample = project && (await getSamples(project)).find((s) => s.name === name);
      if (!sample) throw new Error(`No sample called "${name}" in project "${id}"`);
      return sample;
    }),
  );
}

export async function sampleFiles(projects: CollectionEntry<'projects'>[]): Promise<{ name: string; project: string; cut: Cut }[]> {
  return Promise.all(projects.flatMap(({ id, data }) => (data.samples ?? []).map(async (cut) => ({ name: await fileName(id, cut), project: id, cut }))));
}

/** Cuts one 4:5 sample, moved inwards where it would run off the edge of the photo. */
export async function cutSample(project: string, cut: Cut): Promise<Buffer> {
  const image = sharp(path(project, cut.photo));
  const { width: W = 0, height: H = 0 } = await image.metadata();
  const width = Math.min(Math.round((cut.width / 100) * W), Math.floor((H * SAMPLE.width) / SAMPLE.height));
  const height = Math.round((width * SAMPLE.height) / SAMPLE.width);
  const inside = (centre: number, size: number, total: number): number => Math.round(Math.max(0, Math.min(total - size, (centre / 100) * total - size / 2)));
  return image
    .extract({ left: inside(cut.x, width, W), top: inside(cut.y, height, H), width, height })
    .resize({ width: SAMPLE.width, height: SAMPLE.height, fit: 'fill', kernel: 'lanczos3' })
    .webp({ quality: 80 })
    .toBuffer();
}
