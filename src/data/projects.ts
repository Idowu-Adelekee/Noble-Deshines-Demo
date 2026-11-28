/** Website projects only (no apps, no painting companies). Copy matches the Figma case studies. */
export interface Project {
  slug: string;
  name: string;
  client: string;
  industry: string;
  year: string;
  services: string;
  tags: [string, string];
  platform: string;
  market: string;
  tools: [string, string];
  summary: string;
  cover: string;
  /** has a full case study page */
  detail?: {
    challenge: string;
    challengeBody: string;
    solution: string;
    solutionBody: string;
    galleryIntro: string;
    gallery: { src: string; label: string }[];
    resultHead: string;
    resultBody: string[];
    stats: [string, string, string][];
    note: string;
  };
}

const img = (f: string) => `/images/projects/${f}`;

export const projects: Project[] = [
  {
    slug: 'lelia-homes',
    name: 'Lelia Homes',
    client: 'Lelia Homes',
    industry: 'Real Estate',
    year: '2025',
    services: 'Web Design, Property Listings, Lead Generation',
    tags: ['Website', 'Real Estate'],
    platform: 'Website',
    market: 'Remote',
    tools: ['Figma', 'HTML & CSS'],
    summary: 'A real estate website that presents luxury properties beautifully and turns interested visitors into qualified leads.',
    cover: img('lelia-homes-cover.jpg'),
    detail: {
      challenge: 'Luxury homes, presented like ordinary listings.',
      challengeBody:
        'Lelia Homes sells premium property in a crowded market. Their listings needed to feel as considered as the homes themselves, and every visit needed a clear path to speaking with an agent.',
      solution: 'A calm, image-led site that lets every property sell itself.',
      solutionBody:
        'We designed property listing pages, a hero with a clear enquiry CTA, agent profiles and a multi-page responsive layout, all tied closely to the Lelia Homes brand identity.',
      galleryIntro: 'Home, listings, property and agent pages: one premium system across the whole site.',
      gallery: [
        { src: img('lelia-1.jpg'), label: 'Homepage' },
        { src: img('lelia-2.jpg'), label: 'Listings' },
        { src: img('lelia-3.jpg'), label: 'Property Page' },
        { src: img('lelia-4.jpg'), label: 'Agent Profiles' },
      ],
      resultHead: 'Lelia Homes now looks as premium online as the properties it sells.',
      resultBody: [
        'Large photography, generous spacing and simple navigation let buyers browse comfortably, while enquiry buttons stay in reach on every property page.',
        'The site was built in HTML and CSS from our Figma designs, so new listings slot in without breaking the look of the site.',
      ],
      stats: [
        ['4', 'Key Templates', 'Homepage, listings, property detail and agent profile pages.'],
        ['1', 'Clear CTA', 'One enquiry action on every page, close to the property details.'],
        ['100%', 'Responsive', 'Every template designed and tested for phones first.'],
      ],
      note: 'Luxury buyers notice details. We let the photography lead and kept everything else quiet, so each home gets the attention it deserves',
    },
  },
  {
    slug: 'fab-treasure-foundation',
    name: 'FAB Treasure',
    client: 'FAB Treasure',
    industry: 'Nonprofit',
    year: '2025',
    services: 'Website Redesign, UX Mapping, Web Development',
    tags: ['Website', 'Nonprofit'],
    platform: 'Website',
    market: 'Nigeria',
    tools: ['Figma', 'HTML, CSS & JS'],
    summary: 'A full website redesign for a nonprofit supporting the empowerment and welfare of the girl child.',
    cover: img('fab-treasure-foundation-cover.jpg'),
    detail: {
      challenge: 'A caring mission, hidden behind an outdated website.',
      challengeBody:
        'FAB Treasure Foundation supports the empowerment and welfare of the girl child. Their old site did not reflect the warmth of their work or make it easy for supporters to get involved.',
      solution: 'A warm, mobile-first site that shows love and care in every detail.',
      solutionBody:
        'We redesigned the site from scratch with UX mapping, a brand-aligned colour and type system and conversion-focused CTAs, then built it in HTML, CSS and JavaScript.',
      galleryIntro: 'Home, mission, programmes and donation sections: one caring system across the site.',
      gallery: [
        { src: img('fab-1.jpg'), label: 'Homepage' },
        { src: img('fab-2.jpg'), label: 'Our Mission' },
        { src: img('fab-3.jpg'), label: 'Programmes' },
        { src: img('fab-4.jpg'), label: 'Get Involved' },
      ],
      resultHead: 'FAB Treasure now looks as caring online as it is in the communities it serves.',
      resultBody: [
        'Clear sections explain the mission, show the impact and guide supporters to donate or volunteer, with calls to action placed exactly where people decide.',
      ],
      stats: [
        ['1', 'Full Redesign', 'A complete rebuild, from UX mapping to the final coded website.'],
        ['3', 'Build Tools', 'HTML, CSS and JavaScript, built from our Figma designs.'],
        ['100%', 'Mobile First', 'Every page designed for phones before desktop.'],
      ],
      note: 'Nonprofit design should feel human. We chose every colour, word and photo to show the care behind FAB Treasure’s work',
    },
  },
  {
    slug: 'lady-pharmacists',
    name: 'Lady Pharmacists',
    client: 'ALPs Nigeria',
    industry: 'Healthcare',
    year: '2025',
    services: 'Website Design, Events, Member Registration',
    tags: ['Website', 'Nonprofit'],
    platform: 'Website',
    market: 'Nigeria',
    tools: ['Figma', 'Web Design'],
    summary: 'A credible website for the Association of Lady Pharmacists, showing its mission and programmes across Nigeria.',
    cover: img('association-of-lady-pharmacists-cover.jpg'),
    detail: {
      challenge: 'A respected association without a credible home online.',
      challengeBody:
        'The Association of Lady Pharmacists supports women in pharmacy across Nigeria. They needed a website that communicated their mission, showed their programmes and invited new members to join.',
      solution: 'A professional site that makes joining and taking part simple.',
      solutionBody:
        'We designed the full website: about and mission pages, a programmes and events section, a member registration CTA and a responsive layout that works well on every phone.',
      galleryIntro: 'Home, mission, programmes and membership pages: one credible system for the association.',
      gallery: [
        { src: img('alps-1.jpg'), label: 'Homepage' },
        { src: img('alps-2.jpg'), label: 'Mission' },
        { src: img('alps-3.jpg'), label: 'Events' },
        { src: img('alps-4.jpg'), label: 'Membership' },
      ],
      resultHead: 'ALPs now has a website that matches the standing of its members.',
      resultBody: [
        'Programmes and events are easy to find, the mission is clear in one read, and the registration button sits wherever a pharmacist is ready to join.',
      ],
      stats: [
        ['4', 'Key Sections', 'About, programmes and events, membership and contact.'],
        ['1', 'Member CTA', 'One clear registration path repeated across the site.'],
        ['100%', 'Responsive', 'Designed for the phones most members use every day.'],
      ],
      note: 'Professional associations need trust first. We kept the design calm and credible, so the work of the members always comes first',
    },
  },
  {
    slug: 'tattu',
    name: 'TATTU',
    client: 'TATTU',
    industry: 'Fashion',
    year: '2025',
    services: 'Website Design, Brand Integration, Webflow',
    tags: ['Website', 'Fashion'],
    platform: 'Webflow',
    market: 'Remote',
    tools: ['Figma', 'Webflow'],
    summary: 'A multi-page brand website with storytelling, product showcases and clear paths to conversion.',
    cover: img('tattu-cover.jpg'),
    detail: {
      challenge: 'A bold brand with no digital home that felt like it.',
      challengeBody:
        'TATTU had a strong identity and products people loved, but no website that told its story or guided visitors from first impression to purchase.',
      solution: 'A story-led website where every section moves people closer to buying.',
      solutionBody:
        'We designed a multi-page site with brand identity integration, hero and feature sections, an about and team page, and clear navigation, then built it in Webflow.',
      galleryIntro: 'Home, product, story and team pages: one bold system that carries the TATTU brand.',
      gallery: [
        { src: img('tattu-1.jpg'), label: 'Homepage' },
        { src: img('tattu-2.jpg'), label: 'Products' },
        { src: img('tattu-3.jpg'), label: 'Our Story' },
        { src: img('tattu-4.jpg'), label: 'Team' },
      ],
      resultHead: 'TATTU’s website now feels as bold and confident as the brand itself.',
      resultBody: [
        'Storytelling sections build connection, product showcases do the selling, and the navigation keeps every visitor one click from the next step.',
      ],
      stats: [
        ['5', 'Page Types', 'Home, products, about, team and contact, all on one system.'],
        ['1', 'Brand System', 'The TATTU identity carried into every section and state.'],
        ['1', 'Build Tool', 'Built in Webflow so the team can edit content themselves.'],
      ],
      note: 'A strong brand deserves a website with the same confidence. We let TATTU’s personality lead every layout decision',
    },
  },
  {
    slug: 'wavve-insurance',
    name: 'Wavve Insurance',
    client: 'Wavve Insurance',
    industry: 'Insurance',
    year: '2025',
    services: 'Landing Page, Web Design, Webflow',
    tags: ['Landing Page', 'Insurance'],
    platform: 'Website',
    market: 'Remote',
    tools: ['Figma', 'Webflow'],
    summary: 'A landing page that makes insurance easy to understand, quick to trust and simple to sign up for.',
    cover: img('wavve-insurance-cover.jpg'),
    detail: {
      challenge: 'A good insurance product, explained in a way nobody read.',
      challengeBody:
        'Wavve offered real value, but the product was complex and the old page asked visitors to read too much before they trusted the brand enough to get a quote.',
      solution: 'A page that explains, reassures and asks for the sign-up.',
      solutionBody:
        'We designed a clear landing page with a simple product explainer, trust signals, social proof and a quote CTA, then built it in Webflow with a mobile-first layout.',
      galleryIntro: 'Hero, explainer, trust and quote sections: one clear path from first visit to sign-up.',
      gallery: [
        { src: img('wavve-1.jpg'), label: 'Hero Section' },
        { src: img('wavve-2.jpg'), label: 'Explainer' },
        { src: img('wavve-3.jpg'), label: 'Social Proof' },
        { src: img('wavve-4.jpg'), label: 'Mobile Layout' },
      ],
      resultHead: 'Visitors now understand Wavve in one scroll and know exactly what to do next.',
      resultBody: [
        'We built the page around three questions people ask about insurance: what it covers, why they should trust it, and how to start, each answered on screen.',
      ],
      stats: [
        ['3', 'Key Sections', 'Product explainer, trust signals and quote sign-up, in that order.'],
        ['1', 'Clear CTA', 'One main action repeated wherever visitors are ready to act.'],
        ['100%', 'Responsive', 'Every section designed and tested for phones first.'],
      ],
      note: 'Insurance is about trust. We stripped the jargon out and let proof and plain language do the selling',
    },
  },
  {
    slug: 'brilliant-boomers',
    name: 'Brilliant Boomers',
    client: 'Brilliant Boomers',
    industry: 'Podcast',
    year: '2025',
    services: 'Website Design, Episode Library, Webflow',
    tags: ['Website', 'Podcast'],
    platform: 'Webflow',
    market: 'Remote',
    tools: ['Figma', 'Webflow'],
    summary: 'A bold podcast website built to grow an audience, surface episodes and drive newsletter sign-ups.',
    cover: img('brilliant-boomers-cover.jpg'),
    detail: {
      challenge: 'Great episodes, scattered across too many places.',
      challengeBody:
        'Brilliant Boomers had a loyal audience and a growing episode list, but no central home where new listeners could discover the show, meet the hosts and subscribe.',
      solution: 'One energetic home for every episode, host and listener.',
      solutionBody:
        'We designed the podcast homepage, an episode listing and player section, host bios and a newsletter CTA, with a mobile-responsive layout built in Webflow.',
      galleryIntro: 'Home, episodes, hosts and newsletter sections: one energetic system for the show.',
      gallery: [
        { src: img('bb-1.jpg'), label: 'Homepage' },
        { src: img('bb-2.jpg'), label: 'Episodes' },
        { src: img('bb-3.jpg'), label: 'Hosts' },
        { src: img('bb-4.jpg'), label: 'Newsletter' },
      ],
      resultHead: 'Brilliant Boomers now has a home that turns casual listeners into subscribers.',
      resultBody: [
        'New visitors can play an episode within seconds, explore the back catalogue easily and join the newsletter from any page on the site.',
      ],
      stats: [
        ['4', 'Key Sections', 'Homepage, episode library, host bios and newsletter sign-up.'],
        ['1', 'Built-in Player', 'Listeners press play without leaving the website.'],
        ['1', 'Build Tool', 'Built in Webflow so new episodes go live in minutes.'],
      ],
      note: 'Podcasts live or die on discovery. We made it easy to press play first and subscribe second, and the energy of the show does the rest',
    },
  },
  // Card-only website projects (used on home and service pages)
  { slug: 'al-hidaayah', name: 'AL-Hidaayah', client: 'AL-Hidaayah', industry: 'Nonprofit', year: '2025', services: 'Website', tags: ['Website', 'Nonprofit'], platform: 'WordPress', market: 'Nigeria', tools: ['Figma', 'WordPress'], summary: 'A full community website balancing approachability with authority for a diverse audience.', cover: img('al-hidaayah-cover.jpg') },
  { slug: 'augies-restaurant', name: 'Augie’s Restaurant', client: 'Augie’s', industry: 'Restaurant', year: '2025', services: 'Web Design', tags: ['Website', 'Restaurant'], platform: 'WordPress', market: 'Remote', tools: ['Figma', 'WordPress'], summary: 'A restaurant website with warm photography, menu highlights and a reservation CTA.', cover: img('augies-restaurant-cover.jpg') },
  { slug: 'menset', name: 'Menset', client: 'Menset', industry: 'Menswear', year: '2025', services: 'Web Design', tags: ['Website', 'Ecommerce'], platform: 'Website', market: 'Remote', tools: ['Figma', 'HTML & CSS'], summary: 'A menswear website with editorial layouts and a clear shopping experience.', cover: img('menset-cover.jpg') },
  { slug: 'whizu', name: 'Whizu', client: 'Whizu', industry: 'SaaS', year: '2025', services: 'Web Design', tags: ['Website', 'SaaS'], platform: 'Webflow', market: 'Remote', tools: ['Figma', 'Webflow'], summary: 'A SaaS website that communicates value and drives sign-ups.', cover: img('whizu-cover.jpg') },
  { slug: 'cognitive-psychology', name: 'Cognitive Psychology', client: 'Author', industry: 'Education', year: '2025', services: 'Web Design', tags: ['Website', 'Education'], platform: 'Website', market: 'Remote', tools: ['Figma', 'HTML & CSS'], summary: 'A book website that builds the author’s authority and drives purchases.', cover: img('cognitive-behavioral-psychology-cover.jpg') },
];

export const caseStudies = projects.filter((p) => p.detail);
export const bySlug = (slug: string) => projects.find((p) => p.slug === slug);
export const homeWorks = ['lady-pharmacists', 'fab-treasure-foundation', 'al-hidaayah', 'augies-restaurant'].map((s) => bySlug(s)!);
