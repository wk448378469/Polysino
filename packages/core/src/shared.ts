import type { ChoiceParam, Localized } from './types.ts';

/**
 * Cross-asset params. Every asset that has a season uses exactly this key and
 * these values, so one global setting drives a whole scene.
 */
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'] as const;
export type Season = (typeof SEASONS)[number];

export const SEASON_LABELS: Readonly<Record<Season, Localized>> = {
  spring: { zh: '春', en: 'Spring' },
  summer: { zh: '夏', en: 'Summer' },
  autumn: { zh: '秋', en: 'Autumn' },
  winter: { zh: '冬', en: 'Winter' },
};

export function seasonParam(describe: Localized) {
  return {
    type: 'choice',
    default: 'summer',
    options: SEASONS,
    optionLabels: SEASON_LABELS,
    affects: 'geometry',
    label: { zh: '季节', en: 'Season' },
    describe,
  } as const satisfies ChoiceParam<Season>;
}
