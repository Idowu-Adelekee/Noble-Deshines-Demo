export interface Testimonial {
  name: string;
  role: string;
  quote: string;
  stat: string;
  statLabel: string;
  photo: string;
  avatar: string;
  /** portrait used by the carousel layout (About / Services) */
  cardPhoto: string;
  project?: string;
}

const t = (f: string) => `/images/testimonials/${f}`;

export const testimonials: Testimonial[] = [
  {
    name: 'Jason Fred',
    role: 'Head of Design, GandW',
    quote: 'Noble Deshines is the dream come to life of how you want to collaborate. They always exceed, surprise and push your expectations.',
    stat: '4-8',
    statLabel: 'Weeks to Launch',
    photo: t('jason.png'),
    avatar: t('jason-avatar.png'),
    cardPhoto: t('gabriel.png'),
  },
  {
    name: 'Gabriel Amos',
    role: 'Vice President, Zurey Survey',
    quote: 'Such a creative and thoughtful team of consultants and designers. Our work together was complex. They’re brilliant at what they do!',
    stat: '5.0',
    statLabel: 'Client Rating',
    photo: t('gabriel.png'),
    avatar: t('gabriel-avatar.png'),
    cardPhoto: t('yusuf.png'),
  },
  {
    name: 'Dino Smith',
    role: 'Founder, Dandelion Painting',
    quote: 'My conversions took off since we launched. The new site ranks better and customers finally find us on their own.',
    stat: '3×',
    statLabel: 'More Enquiries',
    photo: t('dino.png'),
    avatar: t('dino-avatar.png'),
    cardPhoto: t('mateo.png'),
  },
  {
    name: 'Yusuf Akorede',
    role: 'CCO, Payzap',
    quote: 'They are true innovative designers and thinkers. Their commitment to the craft of web design is unparalleled.',
    stat: '100%',
    statLabel: 'On-Time Delivery',
    photo: t('yusuf.png'),
    avatar: t('yusuf-avatar.png'),
    cardPhoto: t('dino.png'),
  },
];
