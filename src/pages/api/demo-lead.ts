import type { APIRoute } from 'astro';
import { handleDemoRequest } from '../../lib/server/demo-runtime';
import type { DemoEnvironment } from '../../lib/server/demo-runtime';

export const prerender = false;
export const POST: APIRoute = ({ request, locals }) => handleDemoRequest(
  request, locals.cloudflareEnv as DemoEnvironment | undefined, import.meta.env.DEV,
);
