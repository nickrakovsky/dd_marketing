import type { APIRoute } from 'astro';

// Deployed pages use precompiled assets. Keep request-time image fetching
// disabled while Astro's developer server still provides its image endpoint.
export const ALL: APIRoute = () => new Response(null, {
  status: 404,
  headers: { 'Cache-Control': 'no-store' },
});
