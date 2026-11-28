export const mainNav = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Our Team', href: '/about#team' },
  { label: 'Services', href: '/services' },
  { label: 'Projects', href: '/projects' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact Us', href: '/contact' },
];

/** Footer menu: the main pages plus Terms & Conditions. */
export const footerNav = [...mainNav, { label: 'Terms & Conditions', href: '/terms-and-conditions' }];
