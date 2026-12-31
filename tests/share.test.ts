import { describe, expect, it } from 'vitest';
import { decodeLink, decodeParams, encodeLink, encodeParams, resolveParams, type AnyParamValues } from '@polysino/core';
import { assets, getAsset } from '@polysino/assets';

/** Every param moved off its default. */
const changed = (params: (typeof assets)[number]['params']) => Object.fromEntries(Object.entries(params).map(([key, d]) => [key,
  d.type === 'choice' ? d.options.find(o => o !== d.default)!
    : d.type === 'toggle' ? !d.default
      : d.type === 'range' ? (d.default === d.max ? d.min : d.max)
        : d.default === '#123abc' ? '#abc123' : '#123abc'])) as AnyParamValues;

describe('links to a customized object', () => {
  it.each(assets.map(a => [a.meta.id, a] as const))('brings every param of %s back from its link', (id, asset) => {
    expect(encodeLink(id, asset.params, resolveParams(asset.params))).toBe(id + '/');
    for (const values of [changed(asset.params), ...Object.values(asset.presets).map(p => resolveParams(asset.params, p))]) {
      for (const lang of ['en', 'zh'] as const) {
        const link = decodeLink(encodeLink(id, asset.params, values, lang));
        expect(link).toMatchObject({ id, lang });
        expect(resolveParams(asset.params, decodeParams(asset.params, link.query))).toEqual(values);
      }
    }
  });

  it('writes only what differs, in a short readable form', () => {
    const { params } = getAsset('morin-khuur')!;
    const values = { headStyle: 'abstract', bow: true, woodColor: '#7A4A2A', length: 1.1 + .01 };
    expect(encodeLink('morin-khuur', params, values)).toBe('morin-khuur/?length=1.11&headStyle=abstract&bow=1');
    expect(encodeLink('morin-khuur', params, {}, 'zh')).toBe('zh/morin-khuur/');
  });

  it('skips unknown or outdated values and clamps numbers instead of breaking the link', () => {
    const { params } = getAsset('morin-khuur')!;
    expect(decodeParams(params, 'headStyle=gone&bow=yes&woodColor=red&nothing=1&toString=1&length=&taper=9')).toEqual({ taper: 1 });
    expect(encodeParams(params, {})).toBe('');
  });

  it('reads home pages and pages without the last slash', () => {
    expect(decodeLink('')).toEqual({ id: '', query: '', lang: 'en' });
    expect(decodeLink('zh/')).toEqual({ id: '', query: '', lang: 'zh' });
    expect(decodeLink('zh/ger?walls=8')).toEqual({ id: 'ger', query: 'walls=8', lang: 'zh' });
  });

  it('still reads the links from before objects had pages, also when another app escaped them', () => {
    expect(decodeLink('#ger')).toEqual({ id: 'ger', query: '', lang: 'en' });
    expect(decodeLink('?from=chat#ger?walls=8&chimney=0')).toEqual({ id: 'ger', query: 'walls=8&chimney=0', lang: 'en' });
    expect(decodeLink('#ger%3Fwalls%3D8%26chimney%3D0')).toMatchObject({ id: 'ger', query: 'walls=8&chimney=0' });
    expect(decodeLink('#ger?x=%')).toMatchObject({ id: 'ger', query: 'x=%' });
  });

  it('gives no object an id that is taken by a folder of the site', () => {
    for (const { meta } of assets) expect(['zh', 'assets', 'cards', 'modules']).not.toContain(meta.id);
  });
});
