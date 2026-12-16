import fs from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { imageTransformKey } from '../src/lib/images/transform-key.mjs';

const MARKER = /(['"])__DD_SSR_IMAGE_MANIFEST__\1/g;

async function javascriptFiles(directory) {
  const files = [];
  for (const entry of await fs.readdir(directory, { withFileTypes: true })) {
    const filename = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await javascriptFiles(filename));
    else if (/\.[cm]?js$/.test(entry.name)) files.push(filename);
  }
  return files;
}

/**
 * Astro already generates the exact Image/getImage transforms encountered while
 * prerendering. Record its returned URLs while the private publication samples
 * render, then make that mapping available to request-time rendering.
 *
 * No image manifest or sample HTML is exposed as a public URL.
 */
export default function precompiledImages() {
  const variants = new Map();
  let serverDirectory;
  return {
    name: 'datadocks-precompiled-images',
    hooks: {
      'astro:config:setup': ({ command, updateConfig }) => {
        if (command === 'build') {
          // These transforms are limited to checked-in images. The deployed endpoint remains disabled.
          updateConfig({ image: { dangerouslyProcessSVG: true, endpoint: { entrypoint: './src/lib/images/disabled-endpoint.ts' } } });
        }
      },
      'astro:build:start': ({ setPrerenderer }) => {
        variants.clear();
        setPrerenderer((prerenderer, { outputDirectories }) => {
          serverDirectory = fileURLToPath(outputDirectories.server);
          const collect = (result) => {
            for (const image of result.metadata?.staticImages ?? []) {
              const key = imageTransformKey(image.transform);
              const url = encodeURI(image.finalPath);
              if (variants.has(key) && variants.get(key) !== url) {
                throw new Error(`[precompiled-images] Conflicting optimized URLs for ${key}`);
              }
              variants.set(key, url);
            }
            return result;
          };
          return {
            name: prerenderer.name,
            setup: prerenderer.setup?.bind(prerenderer),
            teardown: prerenderer.teardown?.bind(prerenderer),
            transformImage: prerenderer.transformImage?.bind(prerenderer),
            async getStaticPaths() { return collect(await prerenderer.getStaticPaths()); },
            async render(...args) { return collect(await prerenderer.render(...args)); },
          };
        });
      },
      'astro:build:done': async ({ dir, logger }) => {
        if (variants.size === 0) {
          throw new Error('[precompiled-images] No optimized variants were recorded.');
        }
        // Fail a build with a dangling image URL, rather than returning originals
        // or promising a responsive width that the actual image does not have.
        for (const url of new Set(variants.values())) {
          const pathname = decodeURIComponent(new URL(url, 'https://datadocks.com').pathname);
          await fs.access(new URL(`.${pathname}`, dir));
        }
        const manifest = JSON.stringify(Object.fromEntries([...variants].sort(([a], [b]) => a.localeCompare(b))));
        let replacements = 0;
        for (const filename of await javascriptFiles(serverDirectory)) {
          const source = await fs.readFile(filename, 'utf8');
          const updated = source.replace(MARKER, () => {
            replacements++;
            return manifest;
          });
          if (updated !== source) await fs.writeFile(filename, updated);
        }
        if (replacements === 0) {
          throw new Error('[precompiled-images] Private Worker image manifest marker was not found.');
        }
        logger.info(`Preserved ${variants.size} optimized image variants for request-time pages.`);
      },
    },
  };
}
