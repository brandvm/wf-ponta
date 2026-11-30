// design/variables.json → src/css/variables.css, published the way Webflow
// publishes variables:
//   - every collection's Base values on :root (Webflow's CSS names, from
//     each variable's cssName: "Colors" + "Brand/Navy" →
//     --_colors---brand--navy);
//   - collections with breakpoint modes (breakpointModes) redeclared on
//     :root, body in @media blocks at 991 / 767 / 479;
//   - a class that sets a collection's mode (modeClasses) redeclares that
//     collection's variables on the class, as Webflow does for "variable
//     mode" on a class. Typography Styles works this way: .h1 picks H1.
// design/variables.json is the prototype's source of truth for variables:
// what Webflow will hold once the variable batch is approved and built.
// It is edited by hand or from /design/variables (which saves through the
// dev server and runs this). `pnpm variables` runs it by hand.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BP = { medium: 991, small: 767, tiny: 479 };

export function buildVariables(root) {
  const V = JSON.parse(fs.readFileSync(path.join(root, 'design/variables.json'), 'utf8'));
  const cssOf = {};
  for (const c of V) for (const v of c.variables) cssOf[`${c.collection}/${v.name}`] = v.cssName;
  const num = (x) => String(+Number(x).toPrecision(6));
  const literal = (v, mode, c) => {
    const val = v.values?.[mode] ?? v.values?.[c.modes[0]];
    if (val && typeof val === 'object' && 'value' in val) return `${num(val.value)}${val.unit}`;
    if (v.type === 'Percentage') return `${num(val)}%`;
    if (v.type === 'FontFamily') return `"${val}", ${/serif/i.test(val) && !/sans/i.test(val) ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
    return String(val);
  };
  const value = (v, mode, c) => {
    const alias = v.alias?.[mode] ?? v.alias?.[c.modes[0]];
    if (alias) {
      if (!cssOf[alias]) throw new Error(`${c.collection}/${v.name} (${mode}): alias "${alias}" does not exist`);
      return `var(${cssOf[alias]})`;
    }
    return literal(v, mode, c);
  };
  const decls = (c, mode, pad = '  ') => c.variables.map((v) => `${pad}${v.cssName}: ${value(v, mode, c)};`);

  const out = ['/* GENERATED from design/variables.json by scripts/gen-variables.mjs — do not edit.', '   Edit the variables in /design/variables or in design/variables.json. */', ':root {'];
  for (const c of V) {
    if (c.modeClasses?.Base?.includes('body') && !c.breakpointModes) continue; // declared per element below
    out.push(`  /* ${c.collection} */`, ...decls(c, c.modes[0]));
  }
  out.push('}');
  // Breakpoint modes
  for (const [bp, px] of Object.entries(BP)) {
    const block = [];
    for (const c of V) {
      const mode = c.breakpointModes?.[bp];
      if (mode) block.push(`    /* ${c.collection} · ${mode} */`, ...decls(c, mode, '    '));
    }
    if (block.length) out.push(`@media screen and (max-width: ${px}px) {`, '  :root, body {', ...block, '  }', '}');
  }
  // Classes that set a mode
  for (const c of V) {
    for (const [mode, selectors] of Object.entries(c.modeClasses ?? {})) {
      out.push(`/* ${c.collection} · ${mode} */`, `${selectors.join(', ')} {`, ...decls(c, mode), '}');
    }
  }
  fs.writeFileSync(path.join(root, 'src/css/variables.css'), out.join('\n') + '\n');
  return V.reduce((n, c) => n + c.variables.length, 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  console.log(`src/css/variables.css: ${buildVariables(root)} variables`);
}
