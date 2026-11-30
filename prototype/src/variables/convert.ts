// design/variables.json (Webflow's shape: collections, modes, values with
// units, aliases as "Collection/Name") ⇄ kit's Collection (values as text,
// aliases by name). Aliases inside a collection use the plain name, as kit
// expects; aliases into another collection keep "Collection/Name", the name
// the panel's `external` list offers them under.
import type { Collection, VariableDef } from '@weftly/components';

type Unit = { value: number; unit: string };
export type WfValue = string | number | Unit;
export interface WfVariable {
  name: string;
  type: 'Color' | 'Size' | 'Number' | 'Percentage' | 'FontFamily';
  cssName: string;
  values?: Record<string, WfValue>;
  alias?: Record<string, string>;
}
export interface WfCollection {
  collection: string;
  modes: string[];
  breakpointModes?: Record<string, string>;
  modeClasses?: Record<string, string[]>;
  variables: WfVariable[];
}

const TYPE_TO_KIT = { Color: 'color', Size: 'size', Number: 'number', Percentage: 'percentage', FontFamily: 'font' } as const;
const TYPE_TO_WF = { color: 'Color', size: 'Size', number: 'Number', percentage: 'Percentage', font: 'FontFamily', other: 'Number' } as const;

const slug = (s: string) => s.trim().toLowerCase().replace(/\s+/g, '-');
/** Webflow's CSS name: "Colors" + "Brand/Navy" → --_colors---brand--navy. */
export const webflowCss = (collection: string, name: string) => `--_${slug(collection)}---${name.split('/').map(slug).join('--')}`;

const text = (v: WfValue | undefined): string =>
  v === undefined ? '' : typeof v === 'object' ? `${+v.value.toPrecision(6)}${v.unit}` : String(v);

/** A variable's value in a mode, following aliases across collections. */
export function resolve(all: readonly WfCollection[], coll: WfCollection, v: WfVariable, mode: string, seen = new Set<string>()): string {
  const m = coll.modes.includes(mode) ? mode : coll.modes[0];
  const alias = v.alias?.[m];
  if (alias) {
    const cut = alias.indexOf('/');
    const target = all.find((c) => alias.startsWith(`${c.collection}/`));
    const tv = target?.variables.find((x) => `${target.collection}/${x.name}` === alias);
    if (!target || !tv || seen.has(alias) || cut < 0) return '';
    seen.add(alias);
    return resolve(all, target, tv, mode, seen);
  }
  return text(v.values?.[m] ?? v.values?.[coll.modes[0]]);
}

export function toKit(all: readonly WfCollection[]): Collection[] {
  return all.map((c) => ({
    id: c.collection,
    name: c.collection,
    modes: c.modes,
    variables: c.variables.map((v): VariableDef => {
      const values: Record<string, string> = {};
      const aliases: Record<string, string> = {};
      for (const m of c.modes) {
        values[m] = resolve(all, c, v, m);
        const a = v.alias?.[m];
        if (a) aliases[m] = a.startsWith(`${c.collection}/`) ? a.slice(c.collection.length + 1) : a;
      }
      return { id: v.cssName, name: v.name, type: TYPE_TO_KIT[v.type], values, aliases: Object.keys(aliases).length ? aliases : undefined };
    }),
  }));
}

const parse = (type: WfVariable['type'], s: string): WfValue => {
  const t = s.trim();
  if (type === 'Size') {
    const m = /^(-?[\d.]+)\s*(px|em|rem|%|vw|vh|ch)?$/.exec(t);
    if (m) return { value: Number(m[1]), unit: m[2] ?? 'px' };
    return t;
  }
  if (type === 'Number' || type === 'Percentage') return Number(t.replace('%', '')) || 0;
  return t;
};

/** One collection edited in the panel, back into Webflow's shape (keeps its breakpoint and class modes). */
export function fromKit(all: readonly WfCollection[], edited: Collection): WfCollection[] {
  return all.map((c) => {
    if (c.collection !== edited.id) return c;
    const before = new Map(c.variables.map((v) => [v.cssName, v]));
    const names = new Set(edited.variables.map((v) => v.name));
    return {
      ...c,
      modes: [...edited.modes],
      variables: edited.variables.map((k) => {
        const type = TYPE_TO_WF[k.type];
        const old = before.get(k.id);
        const values: Record<string, WfValue> = {};
        const alias: Record<string, string> = {};
        for (const m of edited.modes) {
          const a = k.aliases?.[m];
          if (a) alias[m] = names.has(a) && !a.includes('/') ? `${c.collection}/${a}` : names.has(a) ? `${c.collection}/${a}` : a;
          else {
            // Unchanged text keeps the stored value (and its unit) exactly.
            const prev = old?.values?.[m];
            values[m] = prev !== undefined && text(prev) === k.values[m] ? prev : parse(type, k.values[m] ?? '');
          }
        }
        const v: WfVariable = { name: k.name, type, cssName: webflowCss(c.collection, k.name) };
        if (Object.keys(values).length) v.values = values;
        if (Object.keys(alias).length) v.alias = alias;
        return v;
      }),
    };
  });
}
