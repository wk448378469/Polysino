import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { assets, ethnicGroups } from '@polysino/assets';

const read = (file: string) => readFileSync(new URL('../' + file, import.meta.url), 'utf8');

describe('published collection guides', () => {
  it.each(['README.md', 'README.en.md'])('links every culture note once in %s', file => {
    const text = read(file);
    const links = [...text.matchAll(/\]\((packages\/assets\/[^)]+\/culture\.md)\)/g)].map(m => m[1]);
    const expected = assets.map(({ meta }) => 'packages/assets/' + meta.category + '/' + meta.id + '/culture.md');
    expect(links.sort()).toEqual(expected.sort());
    const groups = Object.keys(ethnicGroups).length;
    const totals = file === 'README.md'
      ? [assets.length + ' 件模型', groups + ' 个民族']
      : [assets.length + ' models', groups + ' ethnic groups'];
    for (const total of totals) expect(text).toContain(total);
  });

  it('lists shared objects under every registered group on the roadmap', () => {
    const lines = read('docs/ethnic-content-roadmap.md').split('\n');
    for (const [group, label] of Object.entries(ethnicGroups)) {
      const row = lines.find(s => s.startsWith('- [x] ' + label.zh + ' · `'));
      const ids = [...(row ?? '').matchAll(/`([^`]+)`/g)].map(m => m[1]);
      const expected = assets.filter(a => a.meta.ethnicGroups.includes(group)).map(a => a.meta.id);
      expect(ids.sort(), label.zh).toEqual(expected.sort());
    }
  });
});
