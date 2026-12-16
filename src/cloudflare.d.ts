// Only the bindings used by this hybrid browser/Worker project.
// Including the full Workers globals here overrides browser DOM types.
declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}
