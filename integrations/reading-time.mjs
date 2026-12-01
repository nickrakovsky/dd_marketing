import { readFile } from 'node:fs/promises';
import { parseFrontmatter } from '@astrojs/markdown-remark';
import { createProcessor } from '@mdx-js/mdx';
import { marked } from 'marked';
import { parseFragment } from 'parse5';
import remarkGfm from 'remark-gfm';

const mdx = createProcessor({ format: 'mdx', remarkPlugins: [remarkGfm] });
const segmenter = new Intl.Segmenter('en', { granularity: 'word' });
const nonProseElements = new Set([
  'script', 'style', 'template', 'noscript', 'svg', 'canvas', 'iframe', 'form', 'button', 'select', 'textarea', 'pre',
]);
const proseBlocks = new Set([
  'heading', 'paragraph', 'tableCell', 'mdxJsxFlowElement',
  'p', 'div', 'section', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'td', 'th', 'blockquote', 'figcaption',
]);

function isHiddenAttribute({ name, value }) {
  if (name === 'hidden') return value === null || typeof value === 'string';
  return name === 'aria-hidden' && value === 'true';
}

function articleText(node) {
  const kind = node.type ?? node.nodeName;
  const name = node.name ?? node.tagName;
  if (kind === 'text' || kind === 'inlineCode' || kind === '#text') return node.value;
  if (kind === 'break' || name === 'br') return '\n';
  const children = node.children ?? node.childNodes;
  if (!children || nonProseElements.has(name)) return '';
  if ((node.attributes ?? node.attrs)?.some(isHiddenAttribute)) return '';

  // A self-closing SmartLink supplies its visible words as a prop.
  if (name === 'SmartLink' && !children.length) {
    const label = node.attributes.find(attr => attr.name === 'anchorText') ??
      node.attributes.find(attr => attr.name === 'id');
    return typeof label?.value === 'string' ? label.value : '';
  }
  const text = children.map(articleText).join('');
  return proseBlocks.has(kind) || proseBlocks.has(name) ? `\n${text}\n` : text;
}

export function countArticleWords(source, format = 'mdx') {
  const { content } = parseFrontmatter(source);
  // Markdown allows raw HTML; MDX uses JSX and can be read without executing it.
  const tree = format === 'md' ? parseFragment(marked.parse(content, { async: false })) : mdx.parse(content);
  let words = 0;
  for (const segment of segmenter.segment(articleText(tree))) {
    if (segment.isWordLike) words++;
  }
  return words;
}

export function formatReadingTime(words) {
  if (words === 0) return undefined;
  const fast = Math.max(1, Math.round(words / 250));
  const relaxed = Math.max(1, Math.round(words / 180));
  return fast === relaxed ? `${fast} min read` : `${fast}-${relaxed} min read`;
}

// Each import is a small label. The archive can display every estimate without
// loading or rendering the articles, and Vite invalidates it when the file changes.
export function readingTimeModules() {
  return {
    name: 'article-reading-time',
    enforce: 'pre',
    async load(id) {
      const match = /^(.*\.(mdx?))\?reading-time$/.exec(id);
      if (!match) return;
      const [, file, format] = match;
      this.addWatchFile(file);
      const words = countArticleWords(await readFile(file, 'utf8'), format);
      return `export default ${JSON.stringify(formatReadingTime(words))}`;
    },
  };
}
