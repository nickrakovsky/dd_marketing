# Calendly stylesheet review — 4 December 2026

Source: `https://assets.calendly.com/assets/external/widget.css`, retrieved over HTTPS at 11:38:01 UTC. The response was `text/css`, with `Last-Modified: Tue, 01 Dec 2026 20:15:45 GMT`.

The previous 2,461-byte stylesheet was recovered from the existing vendor cache and verified against its committed pin before comparison. The new response is 3,115 bytes.

- Previous SHA-384: `sha384-67uIdVe4m4TxxjpfwKVZM7pU9wV+C8zVGqwoIeqLy3XlM72ibZRsmeq4FEvaFTdp`
- Reviewed SHA-384: `sha384-wW9qX7ABCsMWQvu5c3IugVHzO5hH+LKqxNAq+4TGqQJ0tnPiCTtjdMSeudPWkwAx`

## Review

Parsing both stylesheets shows exactly four added or changed selectors, with no removed selectors:

1. `.calendly-overlay .calendly-focus-guard`: a one-pixel, hidden, non-interactive focus guard.
2. `.calendly-overlay .calendly-popup-close`: resets native/site button presentation while retaining the icon, dimensions and positioning.
3. `.calendly-overlay .calendly-popup-close:focus-visible`: adds a visible keyboard-focus outline and shadow.
4. `.calendly-badge-widget .calendly-badge-content:focus-visible`: adds a visible keyboard-focus outline and shadow.

All other rules are unchanged. The only asset reference remains `/assets/external/close-icon.svg`; there are no `@import` rules or new external destinations. The existing build transformation still rewrites that one icon reference to the separately verified first-party asset. These scoped accessibility/presentation changes are compatible with the existing pinned widget JavaScript; they do not require new script behavior.

The official source and bounded changes support approving this update. The new pin is explicit, and the exact reviewed source is preserved in `src/assets/vendor/calendly.css`. Every build verifies the snapshot before transforming it. Missing or modified bytes fail the build, with no network fallback or integrity bypass. The JavaScript and close-icon pins are unchanged.
