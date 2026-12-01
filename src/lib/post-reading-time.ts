import type { CollectionEntry } from 'astro:content';

const readingTimes = import.meta.glob<string | undefined>('/src/content/posts/**/*.{md,mdx}', {
  eager: true,
  import: 'default',
  query: '?reading-time',
});

export function getPostReadTime(post: CollectionEntry<'posts'> & { filePath?: string }): string | undefined {
  if (post.data.readTime) return post.data.readTime;

  // Content-layer entries retain the source path even when they have a custom ID.
  // Legacy collection IDs are the filename relative to the collection, including its extension.
  const path = post.filePath ?? `src/content/posts/${post.id}`;
  return readingTimes[`/${path}`];
}
