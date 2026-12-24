/**
 * Structured data: what search engines and AI assistants read to know who Kurja is and what each page is about.
 * Only put here what visitors can also see on the site. Never add ratings or reviews: Google does not allow a business to mark up its own.
 */
import { team } from './content';
import { type ServicePage, servicePages } from './service-pages';
import { site } from './site';

type Node = Record<string, unknown>;
const at = (path: string): string => new URL(path, site.url).href;
const id = (name: string): { '@id': string } => ({ '@id': `${site.url}/#${name}` });
export const businessId = id('business');

const [, streetAddress = site.address, addressLocality = 'Bengaluru', postalCode = ''] = /^(.*), (\D+) (\d{6})$/.exec(site.address) ?? [];
const bengaluru = { '@type': 'City', name: 'Bengaluru', alternateName: 'Bangalore', containedInPlace: { '@type': 'State', name: 'Karnataka' } };
/** Bengaluru first, then the rest of India. */
const areaServed = [bengaluru, { '@type': 'Country', name: 'India' }];
const serviceId = (slug: string): string => `${at(`/services/${slug}`)}#service`;
const serviceNode = ({ slug, name, description, includes }: ServicePage): Node => ({
  '@type': 'Service',
  '@id': serviceId(slug),
  name,
  serviceType: name,
  description,
  url: at(`/services/${slug}`),
  provider: businessId,
  areaServed,
  hasOfferCatalog: { '@type': 'OfferCatalog', name, itemListElement: includes.items.map(([item]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: item } })) },
});

const business: Node = {
  '@type': 'HomeAndConstructionBusiness',
  ...businessId,
  name: site.name,
  legalName: site.legalName,
  description: 'Interior design and house construction studio based in Bengaluru, working across India: homes, offices, modular kitchens, turnkey interiors and complete houses.',
  url: at('/'),
  image: at('/og.jpg'),
  logo: at('/icon-512.png'),
  telephone: site.phone,
  email: site.email,
  address: { '@type': 'PostalAddress', streetAddress, addressLocality, addressRegion: 'Karnataka', postalCode, addressCountry: 'IN' },
  hasMap: site.map,
  areaServed,
  contactPoint: { '@type': 'ContactPoint', contactType: 'customer service', telephone: site.phone, email: site.email, areaServed: 'IN', url: at('/contact') },
  founder: team.filter((p) => p.role === 'Founder').map(({ name, role }) => ({ '@type': 'Person', name, jobTitle: role })),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Interior design and construction services', itemListElement: servicePages.map(({ slug, name }) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', '@id': serviceId(slug), name, url: at(`/services/${slug}`) } })) },
  sameAs: [site.instagram, site.linkedin, site.youtube],
};
const website: Node = { '@type': 'WebSite', ...id('website'), url: at('/'), name: site.name, inLanguage: 'en-IN', publisher: businessId };

export interface PageInfo {
  type?: 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage';
  /** The page's short name in the trail shown by Google. Leave out on the homepage. */
  crumb?: string;
  parent?: { name: string; path: string };
}
export function pageGraph(url: string, title: string, description: string, image: string, { type = 'WebPage', crumb, parent }: PageInfo, extra: Node[]): Node {
  const trail = crumb ? [{ name: 'Home', path: '/' }, ...(parent ? [parent] : []), { name: crumb, path: '' }] : [];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      website,
      { '@type': type, '@id': `${url}#page`, url, name: title, description, inLanguage: 'en-IN', isPartOf: id('website'), about: businessId, primaryImageOfPage: { '@type': 'ImageObject', url: image, width: 1200, height: 630 }, ...(crumb && { breadcrumb: { '@id': `${url}#trail` } }) },
      ...(trail.length ? [{ '@type': 'BreadcrumbList', '@id': `${url}#trail`, itemListElement: trail.map(({ name, path }, i) => ({ '@type': 'ListItem', position: i + 1, name, ...(path && { item: at(path) }) })) }] : []),
      ...extra,
    ],
  };
}

export const serviceNodes: Node[] = servicePages.map(serviceNode);
export const servicePageNodes = (page: ServicePage, questions: { q: string; a: string }[]): Node[] => [serviceNode(page), { '@type': 'FAQPage', '@id': `${at(`/services/${page.slug}`)}#questions`, mainEntity: questions.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }];
export const projectNode = (path: string, name: string, headline: string, summary: string): Node => ({ '@type': 'CreativeWork', '@id': `${at(path)}#project`, name, headline, description: summary, url: at(path), image: at(`/og${path.replace('/portfolio', '')}.jpg`), genre: 'Interior design', creator: businessId });
export const listNode = (projects: { id: string; name: string }[]): Node => ({ '@type': 'ItemList', name: 'Projects', itemListElement: projects.map(({ id: slug, name }, i) => ({ '@type': 'ListItem', position: i + 1, name, url: at(`/portfolio/${slug}`) })) });
