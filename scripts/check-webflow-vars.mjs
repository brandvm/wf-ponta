// Every Webflow variable that src/styles.css reads (var(--_…)) must exist in
// the design's variables (prototype/design/variables.json), whose CSS names
// are the ones Webflow publishes. A variable renamed in Webflow is renamed
// in the prototype first; this then fails until styles.css follows.
// Approved by the person 2026-12-01 (AGENTS.md › CSS policy rule 4).
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const design = JSON.parse(readFileSync(new URL('../prototype/design/variables.json', import.meta.url), 'utf8'));
const known = new Set(design.flatMap((c) => c.variables.map((v) => v.cssName)));
// Collections created in Webflow during the build, not in the prototype's file.
for (const n of ['bg', 'border', 'color', 'hover', 'hover-color', 'focus']) known.add(`--_button---${n}`);

const used = new Set([...css.matchAll(/(--_[a-z0-9-]+)/g)].map((m) => m[1]));
const missing = [...used].filter((n) => !known.has(n)).sort();
if (missing.length) {
  console.error(`src/styles.css reads ${missing.length} Webflow variable(s) the design doesn't define:\n  ${missing.join('\n  ')}`);
  process.exit(1);
}
console.log(`check-webflow-vars: ${used.size} Webflow variables in src/styles.css, all defined.`);
