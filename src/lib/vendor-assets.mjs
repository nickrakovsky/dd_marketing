// Public site identifier. A different Bento site requires reviewing new pins.
export const PINNED_BENTO_UUID = 'b4cb9a34a989bcc643714151df7b7154';

// Initial review October 1, 2026; later reviews are noted per asset.
// Mutable vendor URLs must match these exact bytes
// before they can be published as first-party assets. Never auto-update pins.
export const VENDOR_SOURCES = {
  calendlyJs: {
    url: 'https://assets.calendly.com/assets/external/widget.js',
    // Reviewed December 2, 2026 with widget.css: keyboard controls and modal focus handling.
    integrity: 'sha384-4JzKjdcsO0JnQshItcDW2JXSrZqAd9DyGTGZpskpQL/hAjqy/F1ST577AClenIok',
    extension: 'js',
    // Keep clean builds on the reviewed bytes when the mutable upstream changes.
    snapshot: 'src/assets/vendor/calendly.js',
  },
  calendlyCss: {
    url: 'https://assets.calendly.com/assets/external/widget.css',
    // Reviewed December 4, 2026: keyboard-focus styles and close-button resets.
    // No new URL/import; keep the reviewed bytes when the upstream URL changes.
    integrity: 'sha384-wW9qX7ABCsMWQvu5c3IugVHzO5hH+LKqxNAq+4TGqQJ0tnPiCTtjdMSeudPWkwAx',
    extension: 'css',
    snapshot: 'src/assets/vendor/calendly.css',
  },
  calendlyCloseIcon: {
    url: 'https://assets.calendly.com/assets/external/close-icon.svg',
    integrity: 'sha384-H8umMUxydhvKKYYsA4a0Vgv9YGoWxRZYQY7Qihi8SQS1snvFTVKyLQ5C4kYgg/Rv',
    extension: 'svg',
  },
  dealfront: {
    url: 'https://sc.lfeeder.com/lftracker_v1_3P1w24d9vEoamY5n.js',
    // Reviewed October 19, 2026: v2.75.0 defers tracking/plugin initialization
    // during prerendering; destinations and captured fields are unchanged.
    integrity: 'sha384-u2S0Z42kkNtkFxqBoMGD22eGUjjLx6hW0YwMda3cdO2jRihMTeUu8ulJDLumbtwu',
    extension: 'js',
    // Preserve the approved tracker when its mutable upstream URL changes.
    // Verify this snapshot against the same pin before every build.
    snapshot: 'src/assets/vendor/dealfront.js',
  },
  bentoBootstrap: {
    url: `https://fast.bentonow.com?site_uuid=${PINNED_BENTO_UUID}`,
    integrity: 'sha384-5ElqxqJnGcqdrd+glnoCc1ubTBNLjNL2WlCuiuz6oB1hL1s1OCFYcL//K2GiaIpU',
    extension: 'js',
  },
  bentoSdk: {
    url: `https://app.bentonow.com/${PINNED_BENTO_UUID}.js`,
    integrity: 'sha384-wXML0YNxxUzw4ZMCNPmYMgFKJwZWr4rw8/XxyI56JGDzr5oC+To3I0lc3qRqEgJ1',
    extension: 'js',
    // Bento rejects GitHub-hosted build runners with HTTP 403. Publish the
    // reviewed snapshot, checking the same pin before every build.
    snapshot: 'src/assets/vendor/bento-sdk.js',
  },
};

const token = integrity => integrity.slice(7, 23).replaceAll('+', '-').replaceAll('/', '_');
const pathFor = (name, dependency) => {
  const source = VENDOR_SOURCES[name];
  const suffix = dependency ? `.${token(VENDOR_SOURCES[dependency].integrity)}` : '';
  return `/_astro/vendor/${name}.${token(source.integrity)}${suffix}.${source.extension}`;
};

// Paths of transformed assets include their dependency's digest as well.
export const VENDOR_ASSETS = {
  calendlyJs: { path: pathFor('calendlyJs'), integrity: VENDOR_SOURCES.calendlyJs.integrity },
  calendlyCss: { path: pathFor('calendlyCss', 'calendlyCloseIcon') },
  calendlyCloseIcon: { path: pathFor('calendlyCloseIcon') },
  dealfront: { path: pathFor('dealfront'), integrity: VENDOR_SOURCES.dealfront.integrity },
  bentoBootstrap: { path: pathFor('bentoBootstrap', 'bentoSdk') },
  bentoSdk: { path: pathFor('bentoSdk') },
};

export function bentoScriptPath(uuid) {
  if (!uuid) return undefined;
  if (uuid !== PINNED_BENTO_UUID) {
    throw new Error('PUBLIC_BENTO_SITE_UUID does not match the reviewed vendor assets. Review and update the Bento pins before deploying.');
  }
  return VENDOR_ASSETS.bentoBootstrap.path;
}
