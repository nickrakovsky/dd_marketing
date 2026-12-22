/** Shared by the Astro, React and Solid renderers. The enclosing form owns submission. */
export const demoAction = 'Get a Demo';
export const emailInput = {
  type: 'email',
  name: 'email',
  autocomplete: 'email',
  required: true,
  placeholder: 'Enter your email',
} as const;
