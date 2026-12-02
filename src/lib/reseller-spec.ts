/**
 * The reseller API's OpenAPI document, copied from the dashboard repo by scripts/sync-reseller-spec.sh.
 * It is bundled at build time: the docs never fetch it from the dashboard.
 */
import spec from '../data/reseller-openapi.json';

type Operation = { summary?: string; description?: string; tags?: string[] };
type ResellerSpec = {
  info: { title: string; version: string; summary?: string; description?: string };
  paths: Record<string, Record<string, Operation | unknown>>;
};

export const resellerSpec = spec as ResellerSpec;

/** What the reference covers, for its meta description and the search index. */
export const API_DESCRIPTION =
  'HypeProxies API reference: list proxies, manage IP whitelists, passwords and IP replacements, and resell with orders, sub-users, packs and webhooks.';

const HTTP_METHODS = new Set(['get', 'put', 'post', 'delete', 'options', 'head', 'patch', 'trace']);

export interface ApiOperation {
  method: string;
  path: string;
  summary: string;
  description: string;
}

/** Every operation in the spec, grouped by its first tag in the order the tags first appear. */
export const apiSections: { tag: string; operations: ApiOperation[] }[] = (() => {
  const sections = new Map<string, ApiOperation[]>();
  for (const [path, item] of Object.entries(resellerSpec.paths)) {
    for (const [method, value] of Object.entries(item)) {
      if (!HTTP_METHODS.has(method)) continue;
      const op = value as Operation;
      const tag = op.tags?.[0] ?? 'Other';
      if (!sections.has(tag)) sections.set(tag, []);
      sections.get(tag)!.push({ method: method.toUpperCase(), path, summary: op.summary ?? '', description: op.description ?? '' });
    }
  }
  return [...sections].map(([tag, operations]) => ({ tag, operations }));
})();

/** The intro plus every operation's summary, so site search finds the reference. */
export const resellerSearchText = [
  resellerSpec.info.description ?? '',
  ...apiSections.flatMap(({ operations }) => operations.map((op) => op.summary)),
]
  .join(' ')
  .replace(/[`*_#>|[\]()]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
