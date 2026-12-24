/** The picture shown when a project link is shared: its cover photo at 1200 by 630, the size WhatsApp and LinkedIn expect. */
import type { APIContext } from 'astro';
import sharp from 'sharp';
import { coverFile, getProjects } from '../../data/projects';

export async function getStaticPaths() {
  return (await getProjects()).map((project) => ({ params: { slug: project.id }, props: { file: coverFile(project) } }));
}
export async function GET({ props }: APIContext<{ file: string }>): Promise<Response> {
  const image = await sharp(props.file).resize({ width: 1200, height: 630, fit: 'cover', kernel: 'lanczos3' }).jpeg({ quality: 82 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { 'Content-Type': 'image/jpeg' } });
}
