import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { createHomepageStylesheet } from './homepage-stylesheet.mjs';

const href = '/_astro/nested/style.abc.css';
const link = (url = href) => `<link rel="stylesheet" href="${url}">`;
const sample = `<head>${link()}<noscript>${link()}</noscript></head><body data-astro-cid-home>
  <template><div DATA-ASTRO-CID-DIALOG></div></template></body>`;
const absent = '[data-astro-cid-other]';

function fixture(t, css) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'dd-home-css-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const file = path.join(root, href);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, css);
  return { root, file };
}

test('removes only complete selector lists that require an absent scope', t => {
  const keep = [
    '.global:focus{color:red}',
    '[data-astro-cid-home] .menu[aria-expanded=true]{display:block}',
    '[data-astro-cid-dialog]{display:grid}',
    `.shared,button${absent}{color:pink}`,
    `a:has(:not(${absent})){color:green}`,
    `:is(a${absent},.else){color:blue}`,
    `.icon{background:url(../icon.svg)}`,
    `@supports(display:grid){@layer app{.global{display:grid}}}`,
    `.card${absent}{:not(&){color:red}}`,
    `@keyframes animation{from{--selector:'${absent}'}to{opacity:1}}`,
    `@custom-rule anything{foo${absent}{color:blue}}`,
  ];
  const discard = `button${absent},a${absent}:hover{display:flex}`;
  const tail = '@media print{.always{color:black}}';
  const css = keep.join('') + discard + tail;
  const { root, file } = fixture(t, css);
  const result = createHomepageStylesheet(root, sample);
  assert.deepEqual(result.scopes, ['data-astro-cid-dialog', 'data-astro-cid-home']);
  assert.equal(result.sourceHref, href);
  assert.match(result.href, /^\/_astro\/nested\/homepage\.[a-f0-9]{20}\.css$/);
  assert.equal(fs.readFileSync(path.join(root, result.href), 'utf8'), keep.join('') + tail);
  assert.equal(fs.readFileSync(file, 'utf8'), css);
  assert.deepEqual(createHomepageStylesheet(root, sample), result);
  fs.writeFileSync(file, css + '.new{color:red}');
  assert.notEqual(createHomepageStylesheet(root, sample).href, result.href);
});

test('scopes inside negations, namespace attributes, or unknown scope formats are preserved', t => {
  const keep = [
    `*|button:not(${absent})`,
    `:is(${absent},:where(.visible))`,
    '[data-astro-cid-new-format]',
    '[*|data-astro-cid-other]',
    `:nth-child(1 of ${absent})`,
  ].map(selector => `${selector}{color:blue}`).join('');
  const { root } = fixture(t, keep + `@media print{.print${absent}{color:gray}.plain{color:red}}`);
  const result = createHomepageStylesheet(root, sample);
  assert.equal(fs.readFileSync(path.join(root, result.href), 'utf8'), keep + '@media print{.plain{color:red}}');
});

test('unsupported asset layouts, malformed or unchanged CSS retain the original', t => {
  const { root, file } = fixture(t, `button${absent}{color:red}`);
  const area = fs.readdirSync(path.dirname(file));
  for (const html of [
    '<div data-astro-cid-home></div>',
    link(),
    sample + link('/_astro/second.css'),
    sample.replaceAll(href, '/_astro/../escaped.css'),
    sample.replaceAll(href, href + '?v=1'),
    sample.replace('rel="stylesheet"', 'integrity="sha384-pin" rel="stylesheet"'),
  ]) {
    assert.equal(createHomepageStylesheet(root, html), null);
  }
  for (const css of ['.glob{display:block}', `button${absent}:not({color:red}`, '.broken{']) {
    fs.writeFileSync(file, css);
    assert.equal(createHomepageStylesheet(root, sample), null);
  }
  assert.deepEqual(fs.readdirSync(path.dirname(file)), area);
  fs.unlinkSync(file);
  assert.equal(createHomepageStylesheet(root, sample), null);
});
