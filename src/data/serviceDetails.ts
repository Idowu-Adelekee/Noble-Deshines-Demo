/** Copy for the four service detail pages (Figma frames 18860, 18873, 18874, 18875). */
export interface ServiceDetail {
  slug: string;
  heroTags: string[];
  heroAlt: string;
  overviewTitle: string;
  overview: string[];
  overviewImages: { src: string; alt: string }[];
  deliverables: { title: string; text: string }[];
  /** week labels for the four process stages */
  weeks: [string, string, string, string];
  /** project slugs plus the label shown on the card */
  works: { slug: string; label: string }[];
  faqs: { q: string; a: string }[];
}

const ov = (slug: string, a1: string, a2: string) => [
  { src: `/images/services/${slug}/ov-1.jpg`, alt: a1 },
  { src: `/images/services/${slug}/ov-2.jpg`, alt: a2 },
];

export const includes = ['Kickoff workshop', 'One dedicated team', 'Weekly check-ins', 'A written plan first', 'All source files', '30 days of support'];

export const processSteps = [
  { title: 'Discover', text: 'Workshops, interviews and an honest look at the market you’re in.' },
  { title: 'Define', text: 'A clear brief, success measures and a plan you approve before we start.' },
  { title: 'Design', text: 'Two routes, one winner, then every detail refined across real use.' },
  { title: 'Deliver', text: 'Files, guides and launch support, handed over by the same team.' },
];

export const stats = [
  { count: 14, suffix: '+', label: 'Projects shipped', text: 'From first-time founders to growing teams.' },
  { count: 5, decimals: 1, label: 'Client rating', text: 'Average across every project since 2024.' },
  { value: '4-8wk', label: 'Average timeline', text: 'From discovery call to final file handover.' },
  { count: 100, suffix: '%', label: 'Files handed over', text: 'Every source file is yours when we finish.' },
];

/** icon + tile tint for deliverable cards 1-6 */
export const deliverableIcons = [
  { icon: '/images/services/side-icon-1.png', tint: '#e9ebf1' },
  { icon: '/images/services/side-icon-2.png', tint: '#e4e6f0' },
  { icon: '/images/services/side-icon-3.png', tint: 'var(--magenta-100)' },
  { icon: '/images/services/side-icon-4.png', tint: '#e4e6f0' },
  { icon: '/images/services/step-icon-1.png', tint: '#e9ebf1' },
  { icon: '/images/services/step-icon-2.png', tint: '#e4e6f0' },
];

const teamFaq = (who: string) => ({
  q: `Do you work alongside our ${who}?`,
  a: `Yes. We share one plan, one calendar and live files, so your ${who} always knows what is coming and nothing gets done twice.`,
});

export const serviceDetails: ServiceDetail[] = [
  {
    slug: 'branding-identity',
    heroTags: ['Brand Strategy', 'Logo Design', 'Visual Identity'],
    heroAlt: 'Hand holding a red soda can against a blue sky',
    overviewTitle: 'An identity you can explain in one sentence.',
    overview: [
      'Brand identity at Noble Deshines starts with a conversation with the founder, not a questionnaire. We spend the first week learning how you sell, who you compete with and what you would never say, then turn that into one idea the whole identity hangs on.',
      'From there it is a small team: one designer leading, one on the details, and no account managers between you and the work. You see two directions on real applications, choose one and refine it together.',
      'Our Brand Builder package starts at $999 per project for a full identity, social profile branding, document templates and a company profile, agreed before we begin.',
    ],
    overviewImages: ov('branding-identity', 'Noble Deshines logo with brand colours and app icons on navy', 'Noble Deshines logo on a light background'),
    deliverables: [
      { title: 'Brand Strategy', text: 'A focused session that turns your ambition into one clear idea.' },
      { title: 'Logo Design', text: 'A primary mark and wordmark, tested from favicon to shopfront.' },
      { title: 'Visual Identity', text: 'A short palette and type pairing, with a job for every choice.' },
      { title: 'Brand Guidelines', text: 'A compact guide in PDF and Figma that people actually open.' },
      { title: 'Company Profile', text: 'A polished company profile and document templates in your own tools.' },
      { title: 'Social Branding', text: 'Profile images, covers and post templates for every social platform.' },
    ],
    weeks: ['Week 1', 'Week 2', 'Week 3-6', 'Week 7+'],
    works: [
      { slug: 'fab-treasure-foundation', label: 'Nonprofit' },
      { slug: 'tattu', label: 'Fashion' },
      { slug: 'menset', label: 'Menswear' },
    ],
    faqs: [
      { q: 'Can you improve what we have instead of starting over?', a: 'Yes. A lot of our work is evolution, not revolution: we keep what already works for you and fix what is holding it back.' },
      teamFaq('in-house team'),
      { q: 'How long does a project like this take?', a: 'Most identities take four to eight weeks from the first workshop to the final files, depending on how quickly feedback comes back.' },
      { q: 'How many design routes will we see?', a: 'Two clear routes shown on real applications. You choose one and we refine it together until it feels right.' },
      { q: 'What happens after launch day?', a: 'You get every source file, a short guide and thirty days of support, so new pages, posts and print all stay on brand.' },
    ],
  },
  {
    slug: 'creative-content',
    heroTags: ['Campaigns', 'Content Graphics', 'Copywriting'],
    heroAlt: 'Black sunglasses resting on a dark stone plinth',
    overviewTitle: 'Content your audience can’t scroll past.',
    overview: [
      'Creative content at Noble Deshines starts with your audience, not a posting schedule. We learn what your customers care about, what they ignore and where they spend time, then shape one clear message every post, graphic and caption can carry.',
      'From there a small team plans, designs and writes the work together, so visuals and words always agree. You approve a content plan first, then see real drafts before anything goes live.',
      'Content packages are scoped per campaign or per month, with a clear quote agreed before we begin and no surprise invoices along the way.',
    ],
    overviewImages: ov('creative-content', 'Why Simple Design Wins social media design', 'Designed with Purpose social media design with a laptop'),
    deliverables: [
      { title: 'Content Strategy', text: 'A clear plan for what to say, where to say it and how often.' },
      { title: 'Campaigns', text: 'Launch and seasonal campaigns built around one strong idea.' },
      { title: 'Content Graphics', text: 'Branded post, story and ad designs ready for every platform.' },
      { title: 'Copywriting', text: 'Captions, website copy and scripts written in your brand voice.' },
      { title: 'Content Calendar', text: 'A month of posts planned, approved and ready to schedule.' },
      { title: 'Monthly Report', text: 'What worked, what didn’t and what we will try next month.' },
    ],
    weeks: ['Week 1', 'Week 2', 'Week 3-4', 'Ongoing'],
    works: [
      { slug: 'brilliant-boomers', label: 'Podcast' },
      { slug: 'augies-restaurant', label: 'Restaurant' },
      { slug: 'wavve-insurance', label: 'Insurance' },
    ],
    faqs: [
      { q: 'Can you work with content we already have?', a: 'Yes. We often start by reworking your best existing posts and photos, so your feed improves from the very first week.' },
      teamFaq('in-house team'),
      { q: 'How far ahead do you plan content?', a: 'We plan a full month ahead and keep a little room each week for news, trends and anything your business needs to say quickly.' },
      { q: 'How many revisions are included?', a: 'Two rounds on every piece as standard. Most posts are approved after the first, because the plan is agreed before we design.' },
      { q: 'Do you also handle the posting?', a: 'We can. We schedule approved posts on your accounts, or hand over ready files and captions if your team prefers to publish.' },
    ],
  },
  {
    slug: 'ui-ux-web-development',
    heroTags: ['UX/UI Design', 'Web Development', 'E-commerce'],
    heroAlt: 'Figure in red standing inside a sculpted red canyon',
    overviewTitle: 'A website that works as hard as you do.',
    overview: [
      'Every website at Noble Deshines starts with one question: what problem are we solving? We learn how your customers find you, what makes them hesitate and what should happen next, then design every page around that action.',
      'From there one small team designs and builds, so nothing is lost between Figma and the live site. You review real pages with real content, not grey boxes, and launch with a site your team can update.',
      'Our Website Pro plan starts at $499 per month and covers design, development, updates, security monitoring, performance and SEO, agreed before we begin.',
    ],
    overviewImages: ov('ui-ux-web-development', 'Association of Lady Pharmacists website in a browser', 'Urban House website in a browser'),
    deliverables: [
      { title: 'UX Research', text: 'User flows and site maps built around how your customers decide.' },
      { title: 'UI Design', text: 'Bespoke page designs and a UI kit, tested on phone and desktop.' },
      { title: 'Web Development', text: 'Fast, responsive builds for websites, landing pages and web apps.' },
      { title: 'E-commerce', text: 'Online shops with clear product pages and a checkout people finish.' },
      { title: 'SEO Setup', text: 'Clean structure, metadata and speed so customers can find you.' },
      { title: 'Care Plan', text: 'Updates, security monitoring and fixes after your site goes live.' },
    ],
    weeks: ['Week 1', 'Week 2', 'Week 3-6', 'Week 7+'],
    works: [
      { slug: 'lelia-homes', label: 'Real Estate' },
      { slug: 'whizu', label: 'SaaS' },
      { slug: 'cognitive-psychology', label: 'Education' },
    ],
    faqs: [
      { q: 'Can you redesign our current website?', a: 'Yes. We keep what already works, like your content and rankings, and fix what is holding the site back from converting.' },
      teamFaq('developers'),
      { q: 'How long does a website take?', a: 'Most websites launch in four to eight weeks. Larger shops and web apps take longer, and you get a dated plan before we start.' },
      { q: 'Which platforms do you build on?', a: 'WordPress, Webflow and custom code, chosen by what your team needs to edit and how the site has to grow.' },
      { q: 'Do you look after the site after launch?', a: 'Yes. Our care plan covers updates, backups, security monitoring and small changes, so the site stays fast and safe.' },
    ],
  },
  {
    slug: 'marketing-strategy',
    heroTags: ['Digital Strategy', 'Social Media', 'Analytics'],
    heroAlt: 'Glowing pink pyramid reflected on calm blue water',
    overviewTitle: 'A plan that turns attention into customers.',
    overview: [
      'Marketing at Noble Deshines starts with strategy, not ads. We look at where your customers already are, what they need to hear and what your competitors are missing, then build one plan every channel follows.',
      'From there we run the work with you: social media, ad visuals and landing pages, measured monthly with analytics you can read. Our Marketing Momentum plan starts at $199 per month.',
    ],
    overviewImages: ov('marketing-strategy', 'A campaign post on a phone with reach and engagement cards', 'Campaign reach and engagement charts'),
    deliverables: [
      { title: 'Digital Strategy', text: 'A clear plan for channels, audiences and the message for each.' },
      { title: 'Social Media', text: 'Content and community management across three social platforms.' },
      { title: 'Ad Visuals', text: 'Bespoke ad designs made to stop the scroll and drive clicks.' },
      { title: 'Landing Page', text: 'A focused page that turns campaign traffic into real leads.' },
      { title: 'Analytics', text: 'Monthly reports that show what moved and why it moved.' },
      { title: 'Optimisation', text: 'Small, steady changes based on what the numbers tell us.' },
    ],
    weeks: ['Week 1', 'Week 2', 'Week 3-4', 'Monthly'],
    works: [
      { slug: 'wavve-insurance', label: 'Landing Page' },
      { slug: 'al-hidaayah', label: 'Nonprofit' },
      { slug: 'lady-pharmacists', label: 'Healthcare' },
    ],
    faqs: [
      { q: 'Which platforms do you manage?', a: 'We usually manage up to three platforms, chosen by where your customers already spend their time, not by trends.' },
      teamFaq('marketing team'),
      { q: 'When will we start to see results?', a: 'Most clients see steadier engagement within the first month and clearer lead growth by month three, once we have data to act on.' },
      { q: 'Do you run paid ads as well?', a: 'Yes. We design the ads, set up the campaigns and manage the budget you approve, with spend and results reported every month.' },
      { q: 'How do you report on progress?', a: 'A short monthly report and a call: what moved, why it moved and what we will change next, in plain language.' },
    ],
  },
];
