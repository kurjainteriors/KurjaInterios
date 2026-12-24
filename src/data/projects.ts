import { join } from 'node:path';
import { type CollectionEntry, getCollection } from 'astro:content';

export type Project = CollectionEntry<'projects'>;

export async function getProjects(): Promise<Project[]> {
  return (await getCollection('projects')).sort((a, b) => a.data.order - b.data.order);
}

const files = import.meta.glob<{ default: ImageMetadata }>('../content/projects/**/*.webp', { eager: true });

/** Look up a project photo by "<project>/<file>". The build fails if it does not exist. */
export function photo(id: string): ImageMetadata {
  const file = files[`../content/projects/${id}.webp`];
  if (!file) throw new Error(`No project photo called "${id}"`);
  return file.default;
}

/** Where the cover photo is on disk, for pictures made while the site is built. */
export function coverFile(project: Project): string {
  const { src } = project.data.photos[0]!.src;
  const path = Object.keys(files).find((key) => files[key]!.default.src === src);
  if (!path) throw new Error(`No cover photo found for "${project.id}"`);
  return join(process.cwd(), 'src/data', path);
}

export const typeLabel = { home: 'Home', workplace: 'Workplace' } as const;

/** Placeholder facts show while you work on the site, and never in what gets deployed. */
export const showDrafts = import.meta.env.DEV || process.env['SHOW_DRAFTS'] === '1';

export interface Facts { area: string; locality: string; location: string; kind: string; year: string }
export function getFacts({ data }: Project): Facts | undefined {
  const { facts } = data;
  if (!facts || (!facts.confirmed && !showDrafts)) return undefined;
  return {
    area: `${facts.area.toLocaleString('en-IN')}\u00a0sq\u00a0ft`,
    locality: facts.location.split(',')[0]!,
    location: facts.location,
    kind: facts.kind,
    year: String(facts.year),
  };
}

export interface ProjectPhoto { src: ImageMetadata; caption: string; focus?: string }
const asPhoto = ({ src, caption, focus }: Project['data']['photos'][number]): ProjectPhoto => ({ src, caption, ...(focus !== undefined && { focus: String(focus) }) });

export const getCover = (project: Project): ProjectPhoto => asPhoto(project.data.photos[0]!);

/** The photos to show beside the cover: the chosen highlights, or else the next ones in the list. */
export function getHighlights(project: Project): ProjectPhoto[] {
  const { photos, highlights } = project.data;
  if (!highlights) return photos.slice(1, 3).map(asPhoto);
  return highlights.map((file) => {
    const { src } = photo(`${project.id}/${file.replace(/\.webp$/, '')}`);
    const match = photos.find((p) => p.src.src === src);
    if (!match) throw new Error(`${project.data.name}: highlight "${file}" is not in its list of photos`);
    return asPhoto(match);
  });
}
