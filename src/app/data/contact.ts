import { ContactLink } from './models';

/** Email, phone, LinkedIn, GitHub. The contact page and its orbits rely on this order. */
export const CONTACT_LINKS: readonly ContactLink[] = [
  {
    label: 'rakeshshibu360@gmail.com',
    answer: 'Email me',
    href: 'mailto:rakeshshibu360@gmail.com',
    external: false,
  },
  { label: '+91 9361939114', answer: 'Call me', href: 'tel:+919361939114', external: false },
  {
    label: 'LinkedIn',
    answer: 'LinkedIn',
    href: 'https://linkedin.com/in/rakesh-shibu-s-a-aa4303230',
    external: true,
  },
  { label: 'GitHub', answer: 'GitHub', href: 'https://github.com/RakeshShibu', external: true },
];
