import type { Kit } from '@polysino/core';

/**
 * A small herding camp. +Z is south: ger doors face south-south-east.
 * The ovoo stands on its own rise away from the dwellings.
 */
export const steppeCamp: Kit = {
  id: 'steppe-camp',
  name: { zh: '草原营地', en: 'Steppe camp' },
  summary: {
    zh: '两座蒙古包、勒勒车、马匹、苏力德，远处山坡上有一座敖包。切换季节可看到所有资产一起变化。',
    en: 'Two gers, lele carts, horses and a sülde, with an ovoo on a distant rise. Switch the season to see every asset change together.',
  },
  notes: {
    zh: '布局约定：+Z 为南，蒙古包门朝南偏东；敖包远离住处，建在高处。具体摆放仅为示意，不代表固定规制。',
    en: 'Layout conventions: +Z is south and ger doors face south to south-east; the ovoo stands apart on high ground. Exact positions are illustrative, not prescriptive.',
  },
  terrain: { size: 64, resolution: 48, relief: 2.2, feature: 22, seed: 4 },
  placements: [
    { asset: 'ger', at: [0, 0], rotationY: 0.25 },
    { asset: 'ger', at: [-10, 2], rotationY: 0.2, params: { walls: 4, flap: 'closed', chimney: false } },
    { asset: 'lele-cart', at: [9, -5], rotationY: -1.2 },
    { asset: 'lele-cart', at: [11.5, -2], rotationY: -1.3, params: { type: 'covered' } },
    { asset: 'lele-cart', at: [-15, -6], rotationY: 0.4, params: { type: 'water' } },
    { asset: 'mongolian-horse', at: [6, 7], rotationY: 0.9 },
    { asset: 'mongolian-horse', at: [8.5, 9], rotationY: 2.2, params: { saddle: false, coatColor: '#c8a46b', maneColor: '#2a2119' } },
    { asset: 'mongolian-horse', at: [4.5, 10.5], rotationY: -0.4, params: { saddle: false, coatColor: '#e6e1d6', maneColor: '#d4cec2' } },
    { asset: 'sulde', at: [4, -8], params: { height: 3 } },
    { asset: 'ovoo', at: [-20, -22] },
  ],
};
