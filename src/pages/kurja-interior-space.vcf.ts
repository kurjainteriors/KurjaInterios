/** The studio's contact card, built from site.ts so it never goes out of date. */
import { site } from '../data/site';
const text = (s: string): string => s.replace(/([\\,;])/g, '\\$1');
const [, street = site.address, city = '', pin = ''] = /^(.*), (\D+) (\d{6})$/.exec(site.address) ?? [];
export const GET = (): Response =>
  new Response(
    ['BEGIN:VCARD', 'VERSION:3.0', `N:;${text(site.name)};;;`, `FN:${text(site.name)}`, `ORG:${text(site.name)}`, `TEL;TYPE=CELL:${site.phone}`, `EMAIL:${site.email}`, `ADR;TYPE=WORK:;;${text(street)};${text(city)};;${pin};India`, `URL:${site.url}`, 'END:VCARD', ''].join('\r\n'),
    { headers: { 'Content-Type': 'text/vcard; charset=utf-8' } },
  );
