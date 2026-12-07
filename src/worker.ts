import type { SSRManifest } from 'astro';
import { legacyGuideRedirects } from './lib/legacy-guide-redirects.mjs';
import { isInternalPath } from './lib/internal-paths.mjs';
import { CAMPAIGN_ROBOTS, isNoindexAdsUrl } from './lib/campaign-pages.mjs';
import { createExports as createAstroExports } from '@astrojs/cloudflare/entrypoints/server.js';

export function createExports(manifest: SSRManifest) {
  const { default: worker } = createAstroExports(manifest);
  return {
    default: {
      async fetch(...args: Parameters<typeof worker.fetch>) {
        // Block private artifacts before the adapter's static-asset fallback.
        // Production Pages excludes Worker files; this also protects local Pages.
        const url = new URL(args[0].url);
        const pathname = url.pathname;
        if (isInternalPath(pathname)) {
          return new Response('Not found', {
            status: 404,
            headers: { 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' },
          });
        }
        // Some Pages redirects also match /posts/* Worker routing.
        // The adapter's ASSETS.fetch follows them internally and serves a 200
        // duplicate, so return the redirect before entering its asset fallback.
        const destination = legacyGuideRedirects.get(pathname.replace(/\/$/, ''));
        if (destination) {
          url.pathname = destination;
          return new Response(null, {
            status: 301,
            headers: { Location: url.href },
          });
        }
        const response = await worker.fetch(...args);
        if (!isNoindexAdsUrl(url)) return response;
        // Cover redirects and adapter/static fallback responses as well as SSR.
        const headers = new Headers(response.headers);
        headers.set('X-Robots-Tag', CAMPAIGN_ROBOTS);
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers,
        });
      },
    },
  };
}
