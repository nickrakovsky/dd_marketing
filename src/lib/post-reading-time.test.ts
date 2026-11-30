// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { countArticleWords, formatReadingTime } from '../../integrations/reading-time.mjs';

describe('article reading time', () => {
  it('counts the same prose before and after an applet is embedded', () => {
    const prose = 'When can receiving book another truck?';
    const source = [
      '---', 'title: This metadata is outside the article', '---', prose,
      '<RecoveryWindow scenarios={["first hidden outcome", "second hidden outcome"]} />',
      '<style>{`.scenario { display: none; }`}</style>',
      '<script>{`const arrival = "two in the afternoon";`}</script>',
      '<template>Alternative result</template>',
      '<div hidden>Hidden note</div>',
      '{/* An editorial comment */}',
      '```js\nconst example = "some example code";\n```',
    ].join('\n\n');
    expect(countArticleWords(source)).toBe(countArticleWords(prose));
    expect(countArticleWords(prose)).toBe(6);
  });

  it('keeps visible headings, table cells, link labels and bibliography text', () => {
    const source = [
      '# Shift plan',
      '| Door | Load |\n| --- | --- |\n| Two | Chilled freight |',
      'Re**book** [the truck](https://example.com/this/path/is/metadata).',
      '<SmartLink href="/docs" title="Long tooltip" anchorText="Booking instructions" />',
      '<SmartLink anchorText="Ignored fallback">Visible label</SmartLink>',
      '<BibliographyItem id="1">Source notes</BibliographyItem>',
    ].join('\n\n');
    expect(countArticleWords(source)).toBe(16);
  });

  it('preserves ordinary Markdown prose, including inline terms', () => {
    expect(countArticleWords('## Freight\n\nThe `ETA` changed.\n\n![Long image description](dock.jpg)', 'md')).toBe(4);
    expect(countArticleWords('Read <script>some inline implementation</script> this.\n\n<section>Legacy HTML prose</section>', 'md')).toBe(5);
  });

  it('rounds reading speeds to whole minutes and omits an estimate for an empty body', () => {
    expect(formatReadingTime(countArticleWords('<Applet />'))).toBeUndefined();
    expect(formatReadingTime(20)).toBe('1 min read');
    expect(formatReadingTime(500)).toBe('2-3 min read');
    expect(formatReadingTime(1065)).toBe('4-6 min read');
  });
});
