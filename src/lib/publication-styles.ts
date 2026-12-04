/** Replaced with build-only sample results; source and development need no map. */
const serialized: string = '__PUBLICATION_CRITICAL_CSS__';
const criticalStyles: {
  styles: string[];
  byPath: Record<string, number>;
  homepageStylesheet?: { sourceHref: string; href: string; scopes: string[] } | null;
} = serialized.startsWith('{')
  ? JSON.parse(serialized)
  : { styles: [], byPath: {} };

export async function withPublicationStyles(response: Response, pathname: string, criticalPath = pathname): Promise<Response> {
  const css = criticalStyles.styles[criticalStyles.byPath[criticalPath.toLowerCase()]];
  if (!css || response.status !== 200 || !response.headers.get('Content-Type')?.includes('text/html')) return response;

  const source = await response.text();
  const sheet = criticalStyles.homepageStylesheet;
  // A new component or hydrated island can introduce styles beyond the build sample.
  const useHomeSheet = pathname === '/' && sheet && !/<astro-island\b/i.test(source)
    && (source.match(/data-astro-cid-[a-z0-9-]+/gi) ?? []).every(scope => sheet.scopes.includes(scope.toLowerCase()));
  let inserted = false;
  const html = source.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="\/_astro\/[^"<>]+\.css"[^>]*>/g, link => {
    if (useHomeSheet && !/\sintegrity\b/i.test(link)) {
      link = link.replace(` href="${sheet.sourceHref}"`, ` href="${sheet.href}"`);
    }
    const critical = inserted ? '' : `<style data-publication-critical>${css}</style>`;
    inserted = true;
    return `${critical}${link.replace('rel="stylesheet"', 'rel="stylesheet" media="print" data-dd-async-css')}<noscript>${link}</noscript>`;
  });
  const headers = new Headers(response.headers);
  headers.delete('Content-Length');
  headers.delete('ETag');
  return new Response(html, { status: response.status, statusText: response.statusText, headers });
}
