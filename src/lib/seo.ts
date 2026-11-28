/**
 * SEO helpers: structured data (JSON-LD) builders shared by BaseLayout and pages.
 * Copy rules: no em dashes, titles about 60 characters, descriptions 140-160.
 */
import { site } from '@/config/site';

export const abs = (path: string) => new URL(path, site.url).href;
export const ORG_ID = `${site.url}/#organization`;
export const SITE_ID = `${site.url}/#website`;

export const sameAs = ['https://x.com/IamHighNoble', 'https://www.linkedin.com/in/idowu-adeleke/', 'https://www.behance.net/Idowu'];

/** The agency itself, as a local professional service in Abuja. */
export const organization = {
  '@type': ['Organization', 'ProfessionalService'],
  '@id': ORG_ID,
  name: site.name,
  legalName: site.legalName,
  url: `${site.url}/`,
  logo: abs('/apple-touch-icon.png'),
  image: abs('/og/home.jpg'),
  description: site.description,
  email: site.email,
  telephone: '+2349026586467',
  priceRange: '$$',
  founder: { '@type': 'Person', name: 'Idowu Adeleke', jobTitle: 'Founder & Creative Director' },
  address: {
    '@type': 'PostalAddress',
    addressLocality: 'Lugbe, Abuja',
    addressRegion: 'Federal Capital Territory',
    addressCountry: 'NG',
  },
  areaServed: ['Nigeria', 'Africa', 'Europe', 'United States'],
  knowsAbout: ['Brand identity design', 'Logo design', 'UI/UX design', 'Web development', 'Content creation', 'Digital marketing'],
  openingHours: 'Mo-Fr 09:00-18:00',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'sales',
    email: site.email,
    telephone: '+2349026586467',
    areaServed: 'NG',
    availableLanguage: 'English',
  },
  sameAs,
};

export const website = {
  '@type': 'WebSite',
  '@id': SITE_ID,
  url: `${site.url}/`,
  name: site.name,
  inLanguage: 'en',
  publisher: { '@id': ORG_ID },
};

export function breadcrumbs(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(it.path) })),
  };
}

export function faqPage(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
  };
}

export function service(o: { name: string; description: string; path: string; image: string; price?: string; unit?: string }) {
  return {
    '@type': 'Service',
    name: o.name,
    description: o.description,
    url: abs(o.path),
    image: abs(o.image),
    serviceType: o.name,
    provider: { '@id': ORG_ID },
    areaServed: ['Nigeria', 'Worldwide'],
    ...(o.price
      ? { offers: { '@type': 'Offer', price: o.price, priceCurrency: 'USD', ...(o.unit ? { unitText: o.unit } : {}), url: abs('/contact') } }
      : {}),
  };
}
