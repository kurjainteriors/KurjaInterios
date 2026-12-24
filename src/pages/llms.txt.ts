/** A plain-text guide to the site for AI assistants. Written from the same content as the pages, so it stays up to date. */
import type { APIContext } from 'astro';
import { confirmed, extras, finishes } from '../data/estimate';
import { getFacts, getProjects } from '../data/projects';
import { servicePages } from '../data/service-pages';
import { site } from '../data/site';

export async function GET(_: APIContext): Promise<Response> {
  const projects = await getProjects();
  const at = (path: string): string => `${site.url}${path}`;
  const list = (type: 'home' | 'workplace'): string[] =>
    projects
      .filter((p) => p.data.type === type)
      .map((p) => {
        const facts = getFacts(p);
        return `- [${p.data.name}](${at(`/portfolio/${p.id}`)}): ${p.data.headline}. ${p.data.summary}${facts ? ` ${facts.location}, ${facts.area.replaceAll('\u00a0', ' ')}.` : ''}`;
      });
  const lines = [
    `# ${site.name}`,
    '',
    `> Interior design and house construction studio in Bengaluru (Bangalore), India. ${site.name} designs homes, offices, modular kitchens and wardrobes, takes on complete turnkey interiors, and builds houses from the ground up. It works across India. The first consultation is free.`,
    '',
    `- Phone and WhatsApp: ${site.phoneDisplay}`,
    `- Email: ${site.email}`,
    `- Studio: ${site.address}, Karnataka, India`,
    `- Instagram: ${site.instagram}`,
    '',
    '## Main pages',
    '',
    `- [Home](${at('/')}): an introduction to the studio`,
    `- [Portfolio](${at('/portfolio')}): homes and workplaces, with photos`,
    `- [Services](${at('/services')}): what the studio designs, and how turnkey projects work`,
    `- [About](${at('/about')}): the team, and the crane the studio is named after`,
    `- [Contact](${at('/contact')}): book a free consultation${confirmed ? `, or get a rough cost estimate for ${Object.values(finishes).map((f) => f.name.toLowerCase()).join(', ')} finishes. ${extras}` : ''}`,
    '',
    '## Services',
    '',
    ...servicePages.map(({ slug, name, description, includes }) => `- [${name}](${at(`/services/${slug}`)}): ${description} Includes: ${includes.items.map(([item]) => item).join(', ')}.`),
    '',
    '## Homes',
    '',
    ...list('home'),
    '',
    '## Workplaces',
    '',
    ...list('workplace'),
    '',
    '## Optional',
    '',
    `- [Privacy](${at('/privacy')}): what happens to details shared on the site`,
    '',
  ];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
