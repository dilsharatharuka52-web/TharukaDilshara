export type SocialKey =
  | 'linkedin'
  | 'github'
  | 'youtube'
  | 'instagram'
  | 'x'
  | 'discord';

export interface SocialLink {
  key: SocialKey;
  label: string;
  /** Replace the [BRACKETED] placeholder with your real profile URL. */
  url: string;
}

export interface SkillGroup {
  title: string;
  items: string[];
}

export const siteConfig = {
  name: 'Tharuka Dilshara',
  brand: 'Tharuka Dilshara',
  role: 'DevOps Engineer & AI Automation Specialist',
  focus: 'CEO & Founder at Zoy',
  years: '1',
  location: 'Kalutara, Sri Lanka',
  bio: "I'm a DevOps Engineer at heart, helping businesses and AI projects scale through automation and cloud infrastructure. Founder of Zoy, blending reliable systems with web apps and AI automation.",
  tagline: 'Driving scalable infrastructure, automation, and AI workflows for businesses.',
  email: 'tharukadilshara5@gmail.com',
  loginUrl: '[LOGIN_URL]',
  avatar: '/images/avatar.webp',
  avatarSmall: '/images/avatar-small.webp',
  avatarLarge: '/images/avatar-large.webp',
  ogDefault: '/og/default.png',
  description:
    'Practical DevOps, cloud, and AI automation guides by Tharuka Dilshara, founder of Zoy.',
  socials: [
    { key: 'linkedin', label: 'LinkedIn', url: 'https://www.linkedin.com/in/tharuka-dilshara/' },
    { key: 'github', label: 'GitHub', url: 'https://github.com/dilsharatharuka52-web' },
    { key: 'youtube', label: 'YouTube', url: '[YOUTUBE_URL]' },
    { key: 'instagram', label: 'Instagram', url: '[INSTAGRAM_URL]' },
    { key: 'x', label: 'X (Twitter)', url: 'https://x.com/TharukaDil98686' },
    { key: 'discord', label: 'Discord / Telegram / WhatsApp', url: '[COMMUNITY_URL]' },
  ] satisfies SocialLink[],
  booking: {
    label: 'Book a 1:1 session',
    url: '[TOPMATE_OR_CALENDLY_URL]',
  },
  skills: [
    {
      title: 'Cloud',
      items: ['AWS', 'GCP', 'Azure'],
    },
    {
      title: 'Containers & GitOps',
      items: ['Docker', 'Kubernetes', 'GitOps'],
    },
    {
      title: 'Infrastructure as Code',
      items: ['Terraform', 'Ansible'],
    },
    {
      title: 'CI/CD & Automation',
      items: ['CI/CD', 'Python', 'Bash', 'Linux'],
    },
    {
      title: 'AI Infrastructure',
      items: ['Kubeflow', 'MLflow', 'MinIO'],
    },
    {
      title: 'Web & AI Automation',
      items: ['Web development', 'AI automation workflows'],
    },
  ] satisfies SkillGroup[],
  nav: [
    { label: 'Home', href: '/' },
    { label: 'Posts', href: '/posts' },
    { label: 'About', href: '/about' },
    { label: 'Certifications', href: '/certifications' },
    { label: 'Projects', href: '/projects' },
    { label: 'Career', href: '/career' },
    { label: 'Docs', href: '/docs' },
    { label: 'Contact', href: '/contact' },
  ],
  postsPerPage: 12,
  tagFilters: [
    'AI',
    'Cloud',
    'DevOps',
    'Kubernetes',
    'Terraform',
    'CI/CD',
    'Security',
    'Interviews',
    'Career',
  ],
} as const;

export const PLACEHOLDER_PATTERN = /\[[A-Z0-9 _\-/]+\]/;

export function isPlaceholder(value: string | undefined | null): boolean {
  if (!value) return true;
  return PLACEHOLDER_PATTERN.test(value);
}

export function socialHref(url: string): string | undefined {
  return isPlaceholder(url) ? undefined : url;
}

export function siteUrl(site: URL | string | undefined): string {
  if (!site) return 'https://your-name.example';
  return typeof site === 'string' ? site : site.toString();
}

export function absoluteUrl(pathname: string, base: URL | string | undefined): string {
  const baseUrl = new URL(siteUrl(base));
  return new URL(pathname, baseUrl).toString();
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}

export function toISODate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function readingTime(body: string | undefined): number {
  const words = (body ?? '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

export function tagToSlug(tag: string): string {
  return tag
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
