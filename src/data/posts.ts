/** Blog post list metadata. Full article bodies live in src/content/blog/<slug>.md */
export interface PostMeta {
  slug: string;
  title: string;
  excerpt: string;
  date: string; // display date
  iso: string;
  read: string;
  category: string;
  author: 'idowu' | 'ruth' | 'levi';
  image: string;
  imageAlt: string;
  /** blog index / article hero image */
  cover: string;
  coverAlt: string;
  tags: string[];
}

const b = (f: string) => `/images/blog/${f}`;

export const posts: PostMeta[] = [
  { slug: 'why-business-websites-dont-bring-customers', title: 'Why most business websites don’t bring in customers', excerpt: 'Five quiet problems that stop a good-looking site from selling, and the simple fixes we use to turn it around.', date: 'October 27, 2026', iso: '2026-10-27', read: '04 min read', category: 'Marketing', author: 'idowu', image: b('post-1.png'), imageAlt: 'Astronaut standing beside a jet engine', cover: b('cover-1.png'), coverAlt: 'Man in a yellow jacket seated on a wooden chair among dried grass', tags: ['Websites', 'Conversion'] },
  { slug: 'why-every-button-needs-a-purpose', title: 'Behind the design: why every button needs a purpose', excerpt: 'Why we moved one button above the fold, and what that small change taught us about making decisions easier.', date: 'September 29, 2026', iso: '2026-09-29', read: '03 min read', category: 'Design', author: 'idowu', image: b('post-2.png'), imageAlt: 'White modernist house in a desert garden', cover: b('cover-2.png'), coverAlt: 'White modernist house in a desert garden', tags: ['Design', 'UX'] },
  { slug: 'three-things-every-ngo-website-needs', title: 'Three things every NGO website should have, and why', excerpt: 'A clear mission, proof of impact and an easy way to get in touch: the three things supporters look for first.', date: 'August 18, 2026', iso: '2026-08-18', read: '03 min read', category: 'Strategy', author: 'ruth', image: b('post-3.png'), imageAlt: 'Man in a yellow suit seated in a studio', cover: b('cover-3.png'), coverAlt: 'Veiled rider on a white horse standing on a rug in a salt flat', tags: ['Nonprofit', 'Websites'] },
  { slug: 'how-long-does-a-website-take', title: 'How long does a website take? Our 4 to 8 week timeline', excerpt: 'Most of our website projects take four to eight weeks. Here is where that time goes, week by week.', date: 'July 7, 2026', iso: '2026-07-07', read: '03 min read', category: 'Web', author: 'levi', image: b('post-4.png'), imageAlt: '', cover: b('cover-4.png'), coverAlt: 'Dark flower blurred in soft motion', tags: ['Process', 'Websites'] },
  { slug: 'what-problem-are-we-solving', title: 'What problem are we solving? How we start every project', excerpt: 'Strategy comes before visuals. Here is the one question we ask on every first call, and why it matters so much.', date: 'May 26, 2026', iso: '2026-05-26', read: '03 min read', category: 'Process', author: 'idowu', image: b('post-5.png'), imageAlt: '', cover: b('cover-5.png'), coverAlt: 'Woman with closed eyes turned towards soft sunlight', tags: ['Strategy', 'Process'] },
  { slug: 'ai-can-build-a-website-not-your-strategy', title: 'AI can build a website. It can’t build your strategy', excerpt: 'AI tools can now generate a full website in minutes. Here is what they do well, and what they still miss.', date: 'April 14, 2026', iso: '2026-04-14', read: '03 min read', category: 'Insight', author: 'levi', image: b('post-6.png'), imageAlt: '', cover: b('cover-6.png'), coverAlt: 'Astronaut standing beside a giant jet engine', tags: ['AI', 'Strategy'] },
  { slug: 'what-a-brand-identity-project-includes', title: 'What a brand identity project actually includes, step by step', excerpt: 'From the first workshop to the final file: what you actually get, and why each piece earns its place.', date: 'February 24, 2026', iso: '2026-02-24', read: '03 min read', category: 'Branding', author: 'idowu', image: b('post-7.png'), imageAlt: '', cover: b('cover-7.png'), coverAlt: 'Man in a pink suit on a pink floating deck in a still lake', tags: ['Branding', 'Identity'] },
];

export const authors = {
  idowu: { name: 'Idowu Adeleke', role: 'Founder & Creative Director', photo: '/images/team/idowu.jpg', bio: 'Idowu founded Noble Deshines to help brands shine consistently. He still leads every first call himself and answers client messages the same day.' },
  ruth: { name: 'Ruth Akpabio', role: 'Digital Marketer', photo: '/images/team/ruth.jpg', bio: 'Ruth leads marketing and engagement at Noble Deshines, helping brands and nonprofits turn a clear message into steady, measurable growth online.' },
  levi: { name: 'Levi Otis', role: 'FullStack Developer', photo: '/images/team/levi.jpg', bio: 'Levi builds Noble Deshines’ websites and web apps, front end to back end, with a focus on speed, accessibility and sites clients can update themselves.' },
} as const;
