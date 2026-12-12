import { internalPrefixes } from './src/lib/internal-paths.mjs';

export default {
  worker: {
    name: 'dd-marketing-astro7-preview',
    entrypoint: './src/worker.ts',
    compatibilityDate: '2024-09-23',
    compatibilityFlags: ['nodejs_compat'],
    workersDev: false,
    previewUrls: false,
    assets: {
      runWorkerFirst: [
        '/', '/posts', '/posts/*', '/videos/*', '/api/*', '/demo/*', '/sitemap-posts.xml', '/_image',
        ...internalPrefixes.map(prefix => `${prefix}*`),
        '/brand-assets*',
      ],
    },
  },
};
