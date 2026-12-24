/** Writes each material sample as its own small picture when the site is built. */
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { getProjects } from '../../data/projects';
import { cutSample, sampleFiles } from '../../data/samples';

export const getStaticPaths = (async () => {
  const files = await sampleFiles(await getProjects());
  return files.map(({ name, project, cut }) => ({ params: { name }, props: { project, cut } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({ props }) =>
  new Response(new Uint8Array(await cutSample(props.project, props.cut)), { headers: { 'Content-Type': 'image/webp' } });
