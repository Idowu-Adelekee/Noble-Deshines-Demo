export const site = {
  name: 'Noble Deshines',
  legalName: 'Noble Deshines Creative Studio',
  url: 'https://nobledeshines.com',
  tagline: ['Creative agency for start-ups', 'with senior level deliveries'],
  description:
    'Noble Deshines is a creative agency for branding, UI/UX and web development, creative content and marketing. We help brands shine consistently and grow bold.',
  email: 'nobledeshines@gmail.com',
  phone: '+234 902 658 6467',
  phoneHref: 'tel:+2349026586467',
  /** WhatsApp chat with a pre-filled first message, so new leads arrive with context and are easy to spot */
  whatsapp: `https://wa.me/2349026586467?text=${encodeURIComponent("Hi Noble Deshines, I'd like to talk about a project.")}`,
  bookCall: 'https://calendly.com/work2idowu/30min',
  /**
   * Google AdSense. Leave empty until AdSense gives you a publisher ID (looks like ca-pub-1234567890123456).
   * Once set: the AdSense site-verification tag goes on every page, /ads.txt is published, and
   * Auto ads load on the blog only (so service, project and contact pages stay clean for clients).
   */
  adsense: '' as string,
  /** Showreel video URL (MP4). Empty = the play button opens a "coming soon" panel. */
  showreel: '' as string,
  /**
   * Contact forms post straight to Web3Forms (works on a static host, no server needed).
   * The access key is public by design; it is tied to nobledeshines@gmail.com in Web3Forms.
   */
  forms: {
    endpoint: 'https://api.web3forms.com/submit',
    accessKey: '9723deda-7089-4bb1-a3e9-17b46095314a',
  },
  socials: [
    { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61580010626157', icon: '/icons/facebook.svg' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/company/noble-deshines/', icon: '/icons/linkedin.svg' },
    { label: 'X', href: 'https://x.com/IamHighNoble', icon: '/icons/x.svg' },
    { label: 'Instagram', href: 'https://www.instagram.com/highestnoble/', icon: '/icons/instagram.svg' },
  ],
} as const;
