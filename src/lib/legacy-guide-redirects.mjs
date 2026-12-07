const yardGuide = '/posts/best-yard-management-options';

// Astro generates the Pages redirects from the same destinations the Worker serves.
export const legacyGuideRedirects = new Map([
  ['/posts/comparison', '/comparison'],
  ['/posts/datadocks-vs-opendock', '/datadocks-vs-opendock'],
  ['/yard-management', yardGuide],
  ['/posts/what-is-a-yard-management-system-yms', yardGuide],
  ['/posts/yard-management-vs-dock-scheduling-vs-yms', yardGuide],
]);
