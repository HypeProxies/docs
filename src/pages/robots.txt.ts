import type { APIRoute } from 'astro';

/** Every crawler may read every page; "Coming soon" pages keep themselves out with noindex. */
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`);
