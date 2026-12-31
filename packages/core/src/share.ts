import type { AnyParamValues, Localized, ParamDef, ParamSchema } from './types.ts';

/** The public viewer, which opens the links made below. */
export const VIEWER_URL = 'https://wk448378469.github.io/Polysino/';

function write(def: ParamDef, value: unknown): string {
  if (def.type === 'color') return String(value).slice(1).toLowerCase();
  if (def.type === 'toggle') return value ? '1' : '0';
  // Sliders add up steps in floating point: write 0.3, not 0.30000000000000004.
  if (def.type === 'range') return String(Number(Number(value).toFixed(6)));
  return String(value);
}

function read(def: ParamDef, text: string): string | number | boolean | undefined {
  switch (def.type) {
    case 'color':
      return /^[0-9a-f]{6}$/i.test(text) ? '#' + text.toLowerCase() : undefined;
    case 'choice':
      return def.options.includes(text) ? text : undefined;
    case 'toggle':
      return text === '1' ? true : text === '0' ? false : undefined;
    case 'range': {
      const n = Number(text);
      return text.trim() && Number.isFinite(n) ? Math.min(def.max, Math.max(def.min, n)) : undefined;
    }
  }
}

/** The values that differ from the defaults, as a short query string (`headStyle=abstract&bow=1`). */
export function encodeParams(schema: ParamSchema, values: Readonly<Partial<AnyParamValues>>): string {
  const query = new URLSearchParams();
  for (const [key, def] of Object.entries(schema)) {
    const value = values[key];
    if (value !== undefined && write(def, value) !== write(def, def.default)) query.set(key, write(def, value));
  }
  return query.toString();
}

/**
 * Read `encodeParams` output back. Links outlive schema changes, so unknown
 * keys and values that no longer fit are skipped instead of throwing.
 */
export function decodeParams(schema: ParamSchema, query: string): AnyParamValues {
  const out: AnyParamValues = {};
  for (const [key, text] of new URLSearchParams(query)) {
    const def = Object.hasOwn(schema, key) ? schema[key] : undefined;
    const value = def && read(def, text);
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/**
 * Address of an object below the viewer's root: its own page, then any changed
 * params (`ger/?walls=8`, in Chinese `zh/ger/?walls=8`).
 */
export function encodeLink(
  id: string, schema: ParamSchema, values: Readonly<Partial<AnyParamValues>> = {}, lang: keyof Localized = 'en',
): string {
  const query = encodeParams(schema, values);
  return (lang === 'zh' ? 'zh/' : '') + id + '/' + (query && '?' + query);
}

/**
 * Read an address below the viewer's root. The id is empty on the home page.
 * Links from before objects had pages (`#ger?walls=8`) still work, also when
 * another app has escaped their `?` and `&`.
 */
export function decodeLink(address: string): { id: string; query: string; lang: keyof Localized } {
  const [, path = '', search = '', hash = ''] = address.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/s) ?? [];
  const parts = path.split('/').filter(Boolean);
  const lang = parts[0] === 'zh' ? 'zh' : 'en';
  if (lang === 'zh') parts.shift();
  if (hash.length < 2) return { id: parts[0] ?? '', query: search.slice(1), lang };
  let text = hash.slice(1);
  try {
    text = decodeURIComponent(text);
  } catch {
    /* a stray % sign: read the text as it is */
  }
  const [id = '', ...query] = text.split('?');
  return { id, query: query.join('?'), lang };
}
