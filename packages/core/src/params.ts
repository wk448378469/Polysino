import type { ParamDef, ParamSchema, ParamValues } from './types.ts';

const HEX = /^#[0-9a-f]{6}$/i;

export function defineParams<const S extends ParamSchema>(schema: S): S {
  return schema;
}

function check(key: string, def: ParamDef, value: unknown): unknown {
  switch (def.type) {
    case 'color':
      if (typeof value !== 'string' || !HEX.test(value)) {
        throw new TypeError(`param "${key}": expected #rrggbb color, got ${JSON.stringify(value)}`);
      }
      return value.toLowerCase();
    case 'choice':
      if (typeof value !== 'string' || !def.options.includes(value)) {
        throw new TypeError(
          `param "${key}": expected one of ${def.options.join(' | ')}, got ${JSON.stringify(value)}`,
        );
      }
      return value;
    case 'toggle':
      if (typeof value !== 'boolean') {
        throw new TypeError(`param "${key}": expected boolean, got ${JSON.stringify(value)}`);
      }
      return value;
    case 'range':
      if (typeof value !== 'number' || !Number.isFinite(value)) {
        throw new TypeError(`param "${key}": expected number, got ${JSON.stringify(value)}`);
      }
      return Math.min(def.max, Math.max(def.min, value));
  }
}

/**
 * Fill defaults and validate. Unknown keys throw (so a typo from a human or an
 * AI agent fails loudly instead of silently producing the default model).
 * Out-of-range numbers are clamped.
 */
export function resolveParams<S extends ParamSchema>(
  schema: S,
  input: Partial<ParamValues<S>> = {},
): ParamValues<S> {
  for (const key of Object.keys(input)) {
    if (!(key in schema)) {
      throw new TypeError(`unknown param "${key}"; known: ${Object.keys(schema).join(', ')}`);
    }
  }
  const out: Record<string, unknown> = {};
  for (const [key, def] of Object.entries(schema)) {
    const given = (input as Record<string, unknown>)[key];
    out[key] = check(key, def, given === undefined ? def.default : given);
  }
  return out as ParamValues<S>;
}

/** Returns a list of problems with a schema itself (empty when valid). */
export function lintSchema(schema: ParamSchema): string[] {
  const problems: string[] = [];
  for (const [key, def] of Object.entries(schema)) {
    if (!/^[a-z][a-zA-Z0-9]*$/.test(key)) problems.push(`${key}: keys must be camelCase`);
    for (const field of ['label', 'describe'] as const) {
      if (!def[field]?.zh || !def[field]?.en) problems.push(`${key}: ${field} needs zh and en`);
    }
    try {
      check(key, def, def.default);
    } catch (e) {
      problems.push(`${key}: invalid default (${(e as Error).message})`);
    }
    if (def.type === 'range') {
      if (!(def.min < def.max)) problems.push(`${key}: min must be < max`);
      if (def.default < def.min || def.default > def.max) problems.push(`${key}: default out of range`);
    }
    if (def.type === 'choice') {
      if (def.options.length < 2) problems.push(`${key}: choice needs >= 2 options`);
      for (const o of def.options) {
        if (def.optionLabels && !def.optionLabels[o]) problems.push(`${key}: missing optionLabels.${o}`);
      }
    }
  }
  return problems;
}

/** Polyfork-shaped `{id}-params.json` payload. */
export function schemaToJSON(schema: ParamSchema): Record<string, unknown> {
  return JSON.parse(JSON.stringify(schema));
}
