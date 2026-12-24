/**
 * Main photos, cropped for phones while the site is built. A phone shows only the middle of a wide photo,
 * so it gets just that part: fewer bytes to load, and sharper on the screen.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

/** `ratio` is width divided by height, wide enough for a 430px screen. `focus` matches the page. */
const photos = {
  home: { file: 'content/projects/grove-house/bedroom-with-tree-mural.webp', ratio: 0.95, focus: 42, quality: 57 },
  about: { file: 'assets/about/team-at-studio.webp', ratio: 0.98, focus: 66, quality: 56 },
  'home-interiors': { file: 'content/projects/stairway-house/living-room.webp', ratio: 1.2, focus: 50, quality: 62 },
  'office-interiors': { file: 'content/projects/halo-office/boardroom.webp', ratio: 1.2, focus: 50, quality: 62 },
  'modular-kitchens': { file: 'content/projects/mint-house/kitchen.webp', ratio: 1.2, focus: 50, quality: 62 },
  'turnkey-interiors': { file: 'content/projects/teal-house/living-and-dining-room.webp', ratio: 1.2, focus: 50, quality: 62 },
} as const;
export type PhonePhoto = keyof typeof photos;
export const phonePhotos = Object.keys(photos) as PhonePhoto[];
const WIDTHS = [680, 1000];

type Cut = { name: string; id: PhonePhoto; width: number };
async function cuts(id: PhonePhoto): Promise<Cut[]> {
  const { file, ratio, focus, quality } = photos[id];
  const source = await readFile(join(process.cwd(), 'src', file));
  const { width: W = 0, height: H = 0 } = await sharp(source).metadata();
  const most = Math.min(W, Math.round(H * ratio));
  const hash = createHash('sha256').update(source).update(JSON.stringify([ratio, focus, quality, WIDTHS, '4:2:0'])).digest('hex').slice(0, 10);
  return [...new Set(WIDTHS.map((w) => Math.min(w, most)))].map((width) => ({ name: `${id}-${width}-${hash}`, id, width }));
}
export const phoneCuts = async (): Promise<Cut[]> => (await Promise.all(phonePhotos.map(cuts))).flat();
export const phoneSrcset = async (id: PhonePhoto): Promise<string> => (await cuts(id)).map(({ name, width }) => `/photos/${name}.avif ${width}w`).join(', ');

export async function cutPhone({ id, width }: Cut): Promise<Buffer> {
  const { file, ratio, focus, quality } = photos[id];
  const image = sharp(join(process.cwd(), 'src', file));
  const { width: W = 0, height: H = 0 } = await image.metadata();
  const w = Math.min(W, Math.round(H * ratio));
  return image.extract({ left: Math.round(((W - w) * focus) / 100), top: 0, width: w, height: H }).resize({ width, kernel: 'lanczos3' }).avif({ quality, effort: 9, chromaSubsampling: '4:2:0' }).toBuffer();
}
