import type { Group } from 'three';

/** Bilingual text. The repo, site and param labels are Chinese + English only. */
export interface Localized {
  zh: string;
  en: string;
}

interface BaseParam {
  label: Localized;
  /** One plain-language sentence, written so an AI agent can pick values. */
  describe: Localized;
  /** Present when the param changes geometry (not just colors). */
  affects?: 'geometry';
}

export interface ColorParam extends BaseParam {
  type: 'color';
  /** `#rrggbb` (sRGB). Each color param is one color zone. */
  default: string;
}

export interface ChoiceParam<T extends string = string> extends BaseParam {
  type: 'choice';
  default: T;
  options: readonly T[];
  optionLabels?: Readonly<Record<T, Localized>>;
}

export interface ToggleParam extends BaseParam {
  type: 'toggle';
  default: boolean;
}

export interface RangeParam extends BaseParam {
  type: 'range';
  default: number;
  min: number;
  max: number;
  step?: number;
  /** Display unit, e.g. 'm'. */
  unit?: string;
}

export type ParamDef = ColorParam | ChoiceParam | ToggleParam | RangeParam;
export type ParamSchema = Readonly<Record<string, ParamDef>>;

/** Value type of one param definition (distributes over unions). */
export type ParamValue<D> = D extends { type: 'choice'; options: readonly (infer O)[] }
  ? O
  : D extends { type: 'toggle' }
    ? boolean
    : D extends { type: 'range' }
      ? number
      : string;

/** Maps a param schema to the shape of its resolved values. */
export type ParamValues<S extends ParamSchema> = { -readonly [K in keyof S]: ParamValue<S[K]> };

/** Param values when the concrete schema is not known statically. */
export type AnyParamValues = Record<string, string | number | boolean>;

export type AssetCategory =
  | 'instruments'
  | 'dwellings'
  | 'vehicles'
  | 'clothing'
  | 'vessels'
  | 'ritual'
  | 'tools'
  | 'household'
  | 'architecture'
  | 'adornment'
  | 'games';

export interface AssetMeta {
  id: string;
  version: string;
  category: AssetCategory;
  /** Multi-valued: many artifacts are shared across groups. */
  ethnicGroups: readonly string[];
  name: Localized;
  /**
   * The artifact's name in its own group's traditional script (e.g. traditional
   * Mongolian). The only non-Chinese, non-English text allowed; shown on the
   * detail page only. No Cyrillic, no Latin transliterations.
   */
  nativeName?: string;
  summary: Localized;
  tags: readonly string[];
  /** Approximate real-world size at default params, meters [x, y, z]. */
  dimensions: readonly [number, number, number];
  triangleBudget: number;
  /** Short usage/etiquette note shown wherever the asset is listed. */
  etiquette?: Localized;
  /** Sacred objects: never design them as destructible or comic props. */
  sacred?: boolean;
  license: 'CC-BY-4.0';
}

export interface AssetModule<S extends ParamSchema = ParamSchema> {
  meta: AssetMeta;
  params: S;
  presets: Readonly<Record<string, Partial<ParamValues<S>>>>;
  /** Display name of every preset. */
  presetLabels: Readonly<Record<string, Localized>>;
  createAsset(params?: Partial<ParamValues<S>>): Group;
}
