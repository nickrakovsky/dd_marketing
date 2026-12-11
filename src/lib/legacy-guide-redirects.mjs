const yardGuide = '/posts/best-yard-management-options';

// Astro generates the Pages redirects from the same destinations the Worker serves.
export const legacyGuideRedirects = new Map([
  ['/posts/comparison', '/comparison'],
  ['/posts/datadocks-vs-opendock', '/datadocks-vs-opendock'],
  ['/yard-management', yardGuide],
  ['/posts/what-is-a-yard-management-system-yms', yardGuide],
  ['/posts/yard-management-vs-dock-scheduling-vs-yms', yardGuide],
  // Historical inbound links should reach the relevant guide, including when
  // /posts/* is handled by the Worker instead of the Pages redirect rules.
  ['/posts/time-slot-', '/posts/time-slot-management'],
  ['/posts/yard-management-recommendations', yardGuide],
  ['/posts/how-shippers-and-receivers-are-eliminating-detention-and-demurrage-fees', '/posts/truck-detention-accessorial-fees'],
]);
