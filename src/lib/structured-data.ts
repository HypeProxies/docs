/**
 * schema.org JSON-LD for search engines and AI crawlers. Only facts the page itself shows: titles,
 * descriptions, breadcrumbs and a guide's "Updated" date.
 */
import type { Crumb } from '../components/Breadcrumb.astro';
import { links, SITE_DESCRIPTION, SITE_TITLE } from './site';

type Thing = Record<string, unknown>;

const ORGANIZATION_ID = `${links.website}/#organization`;
/** The publisher named in full on every page: crawlers don't follow an @id to another page. */
const PUBLISHER = { '@type': 'Organization', '@id': ORGANIZATION_ID, name: 'HypeProxies', url: links.website };

/** The docs site and the company that publishes it: the home page. */
export const siteGraph = (site: URL): Thing[] => [
  {
    ...PUBLISHER,
    logo: new URL('/assets/img/logo-mark.png', site).href,
  },
  {
    '@type': 'WebSite',
    '@id': `${new URL('/', site).href}#website`,
    name: SITE_TITLE,
    description: SITE_DESCRIPTION,
    url: new URL('/', site).href,
    publisher: PUBLISHER,
    inLanguage: 'en',
  },
];

/** The page's breadcrumb trail; the last crumb is the page itself. */
export const breadcrumbList = (crumbs: Crumb[], canonical: string, site: URL): Thing => ({
  '@type': 'BreadcrumbList',
  itemListElement: crumbs.map((crumb, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: crumb.label,
    item: index === crumbs.length - 1 ? canonical : new URL(crumb.href ?? '/', site).href,
  })),
});

/** A guide or reference page. */
export const techArticle = (page: { headline: string; description: string; url: string; dateModified?: Date }): Thing => ({
  '@type': 'TechArticle',
  headline: page.headline,
  description: page.description,
  url: page.url,
  ...(page.dateModified && { dateModified: page.dateModified.toISOString().slice(0, 10) }),
  publisher: PUBLISHER,
  inLanguage: 'en',
});

/** A service page listing its guides. */
export const collectionPage = (page: { name: string; description: string; url: string; parts: string[] }): Thing => ({
  '@type': 'CollectionPage',
  name: page.name,
  description: page.description,
  url: page.url,
  ...(page.parts.length > 0 && { hasPart: page.parts.map((url) => ({ '@type': 'TechArticle', url })) }),
});

/** One JSON-LD document; `<` is escaped so no text can end the script element. */
export const serializeGraph = (graph: Thing[]) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c');
