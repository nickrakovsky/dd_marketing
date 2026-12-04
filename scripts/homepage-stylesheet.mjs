import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { parse } from 'parse5';
import postcss from 'postcss';
import selectorParser from 'postcss-selector-parser';

const scopeAttribute = /^data-astro-cid-[a-z0-9]+$/;
const assetPath = /^\/_astro\/(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.css$/;
const groupingRules = new Set(['media', 'supports', 'container', 'layer', 'scope', 'starting-style']);

function stylesheetHref(html) {
  const hrefs = new Set();
  let hasIntegrity = false;
  function visit(node) {
    if (node.tagName === 'link') {
      const attrs = Object.fromEntries(node.attrs.map(({ name, value }) => [name, value]));
      const rel = (attrs.rel ?? '').toLowerCase().split(/\s+/);
      const isStyle = rel.includes('stylesheet') || (rel.includes('preload') && attrs.as === 'style');
      if (isStyle && attrs.href?.startsWith('/_astro/')) {
        hrefs.add(attrs.href);
        if (attrs.integrity) hasIntegrity = true;
      }
    }
    node.childNodes?.forEach(visit);
    if (node.content) visit(node.content);
  }
  visit(parse(html, { scriptingEnabled: false }));
  const [href] = hrefs;
  return !hasIntegrity && hrefs.size === 1 && assetPath.test(href) ? href : null;
}

function requiresAbsentScope(rule, scopes) {
  if (!rule.selector.includes('data-astro-cid-')) return false;
  // Nested selectors can reference an outer rule in a negation, e.g. :not(&).
  // Only process flat style rules inside ordinary CSS grouping at-rules.
  if (rule.nodes.some(node => node.type !== 'decl' && node.type !== 'comment')) return false;
  for (let parent = rule.parent; parent?.type !== 'root'; parent = parent.parent) {
    if (parent.type !== 'atrule' || !groupingRules.has(parent.name.toLowerCase())) return false;
  }
  const selectors = selectorParser().astSync(rule.selector).nodes;
  // An attribute inside :not(), :is(), or another function isn't necessarily
  // required. A selector list must be impossible in its entirety to drop it.
  return selectors.every(selector => selector.nodes.some(node =>
    node.type === 'attribute' && !node.namespace && scopeAttribute.test(node.attribute) && !scopes.has(node.attribute)
  ));
}

export function createHomepageStylesheet(buildRoot, homeSampleHtml) {
  const sourceHref = stylesheetHref(homeSampleHtml);
  // Include tokens in templates, inline scripts and styles: a conservative
  // superset of rendered attributes also protects scopes mentioned by JS.
  const scopes = new Set(homeSampleHtml.toLowerCase().match(/\bdata-astro-cid-[a-z0-9]+\b/g) ?? []);
  if (!sourceHref || !scopes.size) return null;
  const sourceFile = path.join(buildRoot, sourceHref);
  if (!fs.existsSync(sourceFile)) return null;

  const original = fs.readFileSync(sourceFile, 'utf8');
  let stylesheet;
  try {
    const css = postcss.parse(original, { from: sourceFile });
    let changed = false;
    css.walkRules(rule => {
      if (requiresAbsentScope(rule, scopes)) {
        rule.remove();
        changed = true;
      }
    });
    if (!changed) return null;
    stylesheet = css.toString();
  } catch {
    // Future CSS syntax that the parsers cannot read keeps the original asset.
    return null;
  }

  const digest = createHash('sha256').update(stylesheet).digest('hex').slice(0, 20);
  const href = path.posix.join(path.posix.dirname(sourceHref), `homepage.${digest}.css`);
  fs.writeFileSync(path.join(buildRoot, href), stylesheet);
  return { sourceHref, href, scopes: [...scopes].sort() };
}
