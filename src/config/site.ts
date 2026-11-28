export const site = {
  name: 'Noble Deshines',
  legalName: 'Noble Deshines Creative Studio',
  url: 'https://nobledeshines.com',
  tagline: ['Creative agency for start-ups', 'with senior level deliveries'],
  description:
    'Noble Deshines is a creative agency in Abuja for branding, UI/UX and web development, creative content and marketing. We help brands shine consistently and grow bold.',
  email: 'nobledeshines@gmail.com',
  phone: '+234 902 658 6467',
  phoneHref: 'tel:+2349026586467',
  whatsapp: 'https://wa.me/2349026586467',
  bookCall: 'https://calendly.com/work2idowu/30min',
  /** Showreel video URL (MP4). Empty = the play button opens a "coming soon" panel. */
  showreel: '' as string,
  address: { area: 'Lugbe', city: 'Abuja, FCT', country: 'Nigeria' },
  socials: [
    { label: 'Facebook', href: 'https://x.com/IamHighNoble', icon: '/icons/facebook.svg' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/idowu-adeleke/', icon: '/icons/linkedin.svg' },
    { label: 'X', href: 'https://x.com/IamHighNoble', icon: '/icons/x.svg', iconOnBrand: '/icons/x-white.svg' },
    { label: 'Instagram', href: 'https://www.behance.net/Idowu', icon: '/icons/instagram.svg' },
  ],
} as const;
