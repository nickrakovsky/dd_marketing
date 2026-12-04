export const outageSource = {
  url: 'https://isitdownorjustme.net/status/opendock-com/',
  retrievedAt: '2026-11-20T12:18:14Z',
} as const;

export function formatSourceDate(timestamp: string): string {
  return new Date(timestamp).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  });
}
