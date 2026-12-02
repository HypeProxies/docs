import type { APIRoute } from 'astro';
import { apiSections, resellerSpec } from '../lib/reseller-spec';
import { guideUrl, RESELLER_API_PATH, servicesWithGuides, SITE_DESCRIPTION, SITE_TITLE } from '../lib/site';

/**
 * Every guide and the whole API in one plain-text file, for AI agents (llms.txt convention). Built
 * from the same guides and spec as the site, so it can't drift from it.
 */
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;
  // Every link becomes an absolute URL: a guide's own anchors (#ssh) to its page, links to other
  // guides written as files (../vps/connecting.md#ssh, as on GitHub) to their pages.
  const absoluteLinks = (markdown: string, page: string) =>
    markdown.replace(/\]\(\s*(<[^>]*>|[^)\s]+)((?:\s+"[^"]*")?)\s*\)/g, (_, raw: string, title: string) => {
      const href = raw.replace(/^<|>$/g, '');
      const resolved = /^[a-z][a-z0-9+.-]*:/i.test(href)
        ? href
        : new URL(href.replace(/\.md(?=$|#)/, '.html'), absolute(page)).href;
      return `](${resolved}${title})`;
    });
  // An operation's description has its own "# Errors" and the like; under "### METHOD path" they move down.
  const nested = (markdown: string) =>
    markdown
      .split(/^(```[\s\S]*?^```)/m)
      .map((part, i) => (i % 2 ? part : part.replace(/^(#{1,3}) /gm, '###$1 ')))
      .join('');

  const guides = (await servicesWithGuides()).flatMap(({ service, guides }) =>
    guides.map((guide) =>
      [
        `# ${guide.data.title}`,
        `URL: ${absolute(guideUrl(guide))}`,
        `Service: ${service.data.title}`,
        `Updated: ${guide.data.last_updated.toISOString().slice(0, 10)}`,
        '',
        guide.data.description,
        '',
        absoluteLinks((guide.body ?? '').trim(), guideUrl(guide)),
      ].join('\n'),
    ),
  );

  const api = [
    `# ${resellerSpec.info.title} (version ${resellerSpec.info.version})`,
    `URL: ${absolute(RESELLER_API_PATH)}`,
    `OpenAPI JSON: ${absolute('/api/reseller/openapi.json')}`,
    '',
    resellerSpec.info.description ?? '',
    ...apiSections.flatMap(({ tag, operations }) => [
      '',
      `## ${tag}`,
      ...operations.flatMap((op) => ['', `### ${op.method} ${op.path}: ${op.summary}`, ...(op.description ? ['', nested(op.description.trim())] : [])]),
    ]),
  ].join('\n');

  const body = [`# ${SITE_TITLE}`, '', `> ${SITE_DESCRIPTION}`, '', ...guides.flatMap((g) => [g, '']), api, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
