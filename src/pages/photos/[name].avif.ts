/** Writes the phone crops of the main photos when the site is built. */
import type { APIRoute, GetStaticPaths, InferGetStaticPropsType } from 'astro';
import { cutPhone, phoneCuts } from '../../data/phone-photos';

export const getStaticPaths = (async () => (await phoneCuts()).map((cut) => ({ params: { name: cut.name }, props: cut }))) satisfies GetStaticPaths;
export const GET: APIRoute<InferGetStaticPropsType<typeof getStaticPaths>> = async ({ props }) => new Response(new Uint8Array(await cutPhone(props)), { headers: { 'Content-Type': 'image/avif' } });
