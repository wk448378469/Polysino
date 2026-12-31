import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { decodeLink, decodeParams, encodeLink, VIEWER_URL } from '@polysino/core';
import { assets, ethnicGroups, getAsset } from '@polysino/assets';
import { llmsText } from '../packages/exporter/src/llms.ts';

const url = (file: string) => new URL('../' + file, import.meta.url);
const read = (file: string) => readFileSync(url(file), 'utf8');
const groups = Object.keys(ethnicGroups).length;

/** Every link into the viewer names a real model and only settings it has. */
function checkViewerLinks(text: string) {
  const links = [...text.matchAll(new RegExp(VIEWER_URL + '((?:zh/)?[a-z-]+/(?:\\?[^)`\\s]*)?)(?=[)`\\s])', 'g'))].map(m => m[1]!).filter(link => link !== 'zh/');
  return links.map(link => {
    const { id, query, lang } = decodeLink(link);
    const asset = getAsset(id);
    expect(asset, link).toBeDefined();
    expect(encodeLink(id, asset!.params, decodeParams(asset!.params, query), lang), link).toBe(link);
    return id;
  });
}

describe('published collection guides', () => {
  it.each(['docs/catalog.md', 'docs/catalog.zh-CN.md'])('links every culture note and model once in %s', file => {
    const text = read(file);
    const links = [...text.matchAll(/\]\((\.\.\/packages\/assets\/[^)]+\/culture\.md)\)/g)].map(m => m[1]);
    expect(links.sort()).toEqual(assets.map(({ meta }) => `../packages/assets/${meta.category}/${meta.id}/culture.md`).sort());
    expect(checkViewerLinks(text).sort()).toEqual(assets.map(a => a.meta.id).sort());
  });

  it.each([
    ['README.md', [assets.length + ' low-poly 3D models', groups + ' ethnic groups', 'all ' + assets.length + ' models']],
    ['README.zh-CN.md', [assets.length + ' 件低多边形 3D 模型', groups + ' 个民族', '全部 ' + assets.length + ' 件']],
    ['docs/catalog.md', [assets.length + ' models', groups + ' ethnic groups']],
    ['docs/catalog.zh-CN.md', [assets.length + ' 件模型', groups + ' 个民族']],
    ['packages/viewer/index.html', [groups + ' ethnic groups']],
  ])('states the current totals in %s', (file, totals) => {
    for (const total of totals) expect(read(file)).toContain(total);
  });

  it.each(['README.md', 'README.zh-CN.md', 'NOTICE.md', 'docs/catalog.md', 'docs/catalog.zh-CN.md'])('has no dead links to files or models in %s', file => {
    const text = read(file);
    checkViewerLinks(text);
    const folder = file.includes('/') ? file.replace(/[^/]+$/, '') : '';
    for (const [, path] of text.matchAll(/\]\((?!https?:|#)([^)]+)\)/g)) expect(existsSync(url(folder + path)), path).toBe(true);
    for (const [, form] of text.matchAll(/issues\/new\?template=([\w.]+)/g)) expect(existsSync(url('.github/ISSUE_TEMPLATE/' + form)), form).toBe(true);
  });

  it('describes every model once for AI assistants', () => {
    const text = llmsText();
    const [, models] = text.split('## Models\n');
    expect(checkViewerLinks(models!).sort()).toEqual(assets.map(a => a.meta.id).sort());
    expect(text.match(/, sacred$/gm)).toHaveLength(assets.filter(a => a.meta.sacred).length);
  });

  it('has notes ready for the version in package.json', () => {
    const { version } = JSON.parse(read('package.json'));
    expect(read(`docs/releases/v${version}.md`)).toContain(`polysino-${version}-glb.zip`);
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
