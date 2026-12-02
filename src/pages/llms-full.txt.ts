import type { APIRoute } from 'astro';
import { apiSections, resellerSpec } from '../lib/reseller-spec';
import { guideUrl, RESELLER_API_PATH, servicesWithGuides, SITE_DESCRIPTION, SITE_TITLE } from '../lib/site';

/**
 * Every guide and the whole API in one plain-text file, for AI agents (llms.txt convention). Built
 * from the same guides and spec as the site, so it can't drift from it.
 */
export const GET: APIRoute = async ({ site }) => {
  const absolute = (path: string) => new URL(path, site).href;
  // Guides link each other as files (../vps/connecting.md#ssh); here they become page URLs.
  const fileLinks = (markdown: string, from: string) =>
    markdown.replace(/\]\((?![a-z][a-z0-9+.-]*:|\/|#)([^)\s]+?)\.md(#[^)\s]*)?\)/gi, (_, file: string, hash = '') =>
      `](${new URL(`${file}.html${hash}`, absolute(from)).href})`,
    );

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
        fileLinks((guide.body ?? '').trim(), guideUrl(guide)),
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
      ...operations.flatMap((op) => ['', `### ${op.method} ${op.path}: ${op.summary}`, ...(op.description ? ['', op.description.trim()] : [])]),
    ]),
  ].join('\n');

  const body = [`# ${SITE_TITLE}`, '', `> ${SITE_DESCRIPTION}`, '', ...guides.flatMap((g) => [g, '']), api, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
