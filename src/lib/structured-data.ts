import type { CollectionEntry } from 'astro:content';
import {
  siteConfig,
  socialHref,
  absoluteUrl,
  isPlaceholder,
  siteUrl,
} from './site';

export function buildPersonJsonLd(
  site: URL | string | undefined,
  certs: CollectionEntry<'certs'>[] = [],
): Record<string, unknown> {
  const base = siteUrl(site).replace(/\/+$/, '');
  const sameAs = siteConfig.socials
    .map((social) => socialHref(social.url))
    .filter((url): url is string => Boolean(url));

  const credentials = certs
    .filter((cert) => !cert.data.placeholder && !cert.data.inProgress)
    .map((cert) => ({
      '@type': 'EducationalOccupationalCredential',
      name: cert.data.name,
      credentialCategory: 'certificate',
      recognizedBy: {
        '@type': 'Organization',
        name: cert.data.issuer,
      },
      ...(cert.data.verifyUrl && !isPlaceholder(cert.data.verifyUrl)
        ? { url: cert.data.verifyUrl }
        : {}),
    }));

  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: siteConfig.name,
    jobTitle: 'DevOps Engineer',
    description: siteConfig.bio,
    url: `${base}/`,
    image: absoluteUrl(siteConfig.avatarLarge, base),
    knowsAbout: siteConfig.skills.flatMap((group) => group.items),
    sameAs,
    hasCredential: credentials,
    worksFor: {
      '@type': 'Organization',
      name: 'Zoy',
    },
    ...(!isPlaceholder(siteConfig.location)
      ? {
          address: {
            '@type': 'PostalAddress',
            addressLocality: siteConfig.location.split(',')[0]?.trim() ?? siteConfig.location,
            addressCountry: 'LK',
          },
        }
      : {}),
    ...(!isPlaceholder(siteConfig.email) ? { email: siteConfig.email } : {}),
  };
}

export function buildWebsiteJsonLd(site: URL | string | undefined): Record<string, unknown> {
  const base = siteUrl(site).replace(/\/+$/, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.brand,
    url: `${base}/`,
    description: siteConfig.description,
    inLanguage: 'en',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${base}/?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}
