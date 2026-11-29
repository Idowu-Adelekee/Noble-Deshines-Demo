export interface Service {
  slug: string;
  number: string;
  name: string;
  short: string;
  points: string[];
  icon: string;
  /** brand tint used for the number chip and icon tile */
  tint: string;
  /** Services page row */
  long: string;
  tags: string[];
  rowIcon: string;
  rowImage: string;
  rowImageAlt: string;
}

export const services: Service[] = [
  {
    slug: 'ui-ux-web-development',
    number: '01',
    name: 'UI/UX & Web Development',
    short: 'Websites and web apps we design and build to convert, and to last.',
    points: ['UI/UX design', 'Web development', 'E-commerce'],
    icon: '/images/services/icon-web.png',
    tint: '#e9ebf1',
    long: 'Websites and digital products designed in Figma and built to perform, with a clear scope, real content and no surprise invoices.',
    tags: ['UX/UI Design', 'Landing Pages', 'Web Development', 'E-commerce', 'SEO Setup'],
    rowIcon: '/images/services/row-icon-3.png',
    rowImage: '/images/services/row-web.jpg',
    rowImageAlt: 'Lelia Homes and Wavve websites shown in browser windows',
  },
  {
    slug: 'branding-identity',
    number: '02',
    name: 'Branding & Identity',
    short: 'Logos, brand strategy and visual systems that hold up from app icon to storefront.',
    points: ['Logo design', 'Brand strategy', 'Brand guidelines'],
    icon: '/images/services/icon-branding.png',
    tint: 'var(--magenta-100)',
    long: 'Logo, brand strategy and visual identity, built by a designer you speak to directly and delivered as a clear, fixed-price package.',
    tags: ['Brand Strategy', 'Logo Design', 'Visual Identity', 'Brand Guidelines', 'Company Profile'],
    rowIcon: '/images/services/row-icon-1.png',
    rowImage: '/images/services/row-logo.jpg',
    rowImageAlt: 'Noble Deshines logo with brand colours and app icons',
  },
  {
    slug: 'creative-content',
    number: '03',
    name: 'Creative Content',
    short: 'Campaigns, content graphics and copy your audience can’t ignore or scroll past.',
    points: ['Campaigns', 'Social content', 'Copywriting'],
    icon: '/images/services/icon-content.png',
    tint: '#efedf3',
    long: 'Campaigns, content graphics and copy, planned with you and made to stop the scroll on every platform you use.',
    tags: ['Campaigns', 'Content Graphics', 'Copywriting', 'Social Content', 'Content Calendar'],
    rowIcon: '/images/services/row-icon-2.png',
    rowImage: '/images/services/row-content.jpg',
    rowImageAlt: 'Three Noble Deshines social media designs',
  },
  {
    slug: 'marketing-strategy',
    number: '04',
    name: 'Marketing & Strategy',
    short: 'Smart plans, social media and analytics made to turn heads and drive growth.',
    points: ['Digital strategy', 'Social media', 'Analytics'],
    icon: '/images/services/icon-marketing.png',
    tint: '#e4e6f0',
    long: 'Marketing plans, social media and analytics that work together, so your website, ads and posts all say the same thing.',
    tags: ['Digital Strategy', 'Social Media', 'Marketing', 'Analytics', 'Launch Campaign'],
    rowIcon: '/images/services/row-icon-4.png',
    rowImage: '/images/services/row-marketing.jpg',
    rowImageAlt: 'A campaign post on a phone next to reach and engagement charts',
  },
];
