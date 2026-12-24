/** Contact details and site-wide settings. Change them here and every page follows. */
export const site = {
  name: 'Kurja Interior Space',
  legalName: 'Kurja Interior Space LLP',
  url: 'https://www.kurjainteriors.in',
  phone: '+919845462920',
  phoneDisplay: '+91 98454 62920',
  whatsapp: 'https://wa.me/919845462920',
  email: 'kurjainteriors@gmail.com',
  address: '#51, 3rd Block, D Group Layout, Herohalli, Bengaluru 560091',
  map: 'https://www.google.com/maps/search/?api=1&query=51%2C%203rd%20Block%2C%20D%20Group%20Layout%2C%20Herohalli%2C%20Bengaluru%20560091',
  instagram: 'https://www.instagram.com/kurjainteriorspace/',
  linkedin: 'https://www.linkedin.com/company/kurja-interior-space/',
  youtube: 'https://youtube.com/@kurjainteriorspace',
  /** Paste the codes from Google Search Console and Bing Webmaster Tools here. Only the code, not the whole tag. */
  verify: { google: '', bing: '' } as { google: string; bing: string },
  /** 'classic' is the approved homepage. 'motion' is the scroll-led experiment. */
  homepage: 'classic' as 'classic' | 'motion',
} as const;

export const nav = [
  { label: 'Portfolio', href: '/portfolio' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
] as const;

/** The page's address without `.html` or a trailing slash, the same in development and in the finished build. */
export const pagePath = (url: URL): string => url.pathname.replace(/\.html$/, '').replace(/\/index$/, '/').replace(/(.)\/$/, '$1');
