// Validates scenario/comparison data: protocol and glossary references, table integrity.
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// --- РџСЂРѕС‚РѕРєРѕР»С‹ ---
const domainsDir = 'src/entities/protocol/model/domains';
const protocolSlugs = new Set();
for (const f of fs.readdirSync(path.join(root, domainsDir))) {
  for (const m of read(path.join(domainsDir, f)).matchAll(/\n  \{\n    slug:\s*'([^']+)'/g)) {
    protocolSlugs.add(m[1]);
  }
}

// --- Р“Р»РѕСЃСЃР°СЂРёР№ ---
const glossaryIds = new Set(
  [...read('src/entities/glossary/model/termsData.ts').matchAll(/^\s{4}id:\s*'([^']+)'/gm)].map((m) => m[1]),
);

const errors = [];

// --- РЎС†РµРЅР°СЂРёРё ---
const scen = read('src/entities/scenario/model/scenariosData.ts');
const scenarioSlugs = [...scen.matchAll(/^\s{4}slug:\s*'([^']+)'/gm)].map((m) => m[1]);
const stepProtoRefs = [...scen.matchAll(/protocolSlug:\s*'([^']+)'/g)].map((m) => m[1]);
for (const s of stepProtoRefs) if (!protocolSlugs.has(s)) errors.push(`scenario: unknown protocolSlug "${s}"`);
const scenGloss = [...scen.matchAll(/glossaryTermIds:\s*\[([^\]]*)\]/g)].flatMap((m) =>
  [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]),
);
for (const g of scenGloss) if (!glossaryIds.has(g)) errors.push(`scenario: unknown glossary id "${g}"`);

// С€Р°РіРё РїРѕ СЃС†РµРЅР°СЂРёСЏРј
const scenBlocks = scen.split(/\n  \{\n    slug:/).slice(1);
const scenarioSummary = scenBlocks.map((b) => {
  const slug = b.match(/^\s*'([^']+)'/)[1];
  const steps = [...b.matchAll(/stepNumber:\s*(\d+)/g)].map((m) => Number(m[1]));
  const sequential = steps.every((n, i) => n === i + 1);
  if (!sequential) errors.push(`scenario ${slug}: stepNumber not sequential`);
  if (steps.length < 6) errors.push(`scenario ${slug}: fewer than 6 steps`);
  return `${slug}: ${steps.length} steps`;
});

// --- РЎСЂР°РІРЅРµРЅРёСЏ ---
const cmpFiles = ['networkComparisons.ts', 'serviceComparisons.ts'];
const comparisonSummary = [];
let comparisonCount = 0;
for (const f of cmpFiles) {
  const txt = read(`src/entities/comparison/model/tables/${f}`);
  const blocks = txt.split(/\n  \{\n    slug:/).slice(1);
  for (const b of blocks) {
    comparisonCount++;
    const slug = b.match(/^\s*'([^']+)'/)[1];

    // items
    const itemsBlock = b.slice(b.indexOf('items: ['), b.indexOf('criteria: ['));
    const itemIds = [...itemsBlock.matchAll(/^\s{8}id:\s*'([^']+)'/gm)].map((m) => m[1]);
    const itemSlugs = [...itemsBlock.matchAll(/protocolSlug:\s*'([^']+)'/g)].map((m) => m[1]);
    for (const s of itemSlugs) if (!protocolSlugs.has(s)) errors.push(`comparison ${slug}: unknown protocolSlug "${s}"`);

    // criteria
    const critBlock = b.slice(b.indexOf('criteria: ['), b.indexOf('rows: ['));
    const critIds = [...critBlock.matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]);

    // rows
    const rowsBlock = b.slice(b.indexOf('rows: ['), b.indexOf('verdict: {'));
    const rowChunks = rowsBlock.split(/criterionId:/).slice(1);
    const rowCritIds = rowChunks.map((c) => c.match(/'([^']+)'/)[1]);
    for (const c of rowCritIds) if (!critIds.includes(c)) errors.push(`comparison ${slug}: row criterion "${c}" not in criteria`);
    for (const c of critIds) if (!rowCritIds.includes(c)) errors.push(`comparison ${slug}: criterion "${c}" has no row`);

    for (const chunk of rowChunks) {
      const valuesBlock = chunk.slice(chunk.indexOf('values: {'), chunk.indexOf('},', chunk.indexOf('values: {')));
      const keys = [...valuesBlock.matchAll(/^\s{10}(?:'([^']+)'|([a-z0-9]+)):/gm)].map((m) => m[1] || m[2]);
      for (const id of itemIds) if (!keys.includes(id)) errors.push(`comparison ${slug}: row missing value for "${id}"`);
      const win = chunk.match(/winnerId:\s*'([^']+)'/);
      if (win && !itemIds.includes(win[1])) errors.push(`comparison ${slug}: bad winnerId "${win[1]}"`);
    }

    // verdict
    const verdictBlock = b.slice(b.indexOf('verdict: {'));
    const recIds = [...verdictBlock.matchAll(/itemId:\s*'([^']+)'/g)].map((m) => m[1]);
    for (const id of recIds) if (!itemIds.includes(id)) errors.push(`comparison ${slug}: recommendation itemId "${id}" unknown`);
    for (const id of itemIds) if (!recIds.includes(id)) errors.push(`comparison ${slug}: no recommendation for "${id}"`);

    // glossary
    const gl = [...b.matchAll(/glossaryTermIds:\s*\[([^\]]*)\]/g)].flatMap((m) => [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]));
    for (const g of gl) if (!glossaryIds.has(g)) errors.push(`comparison ${slug}: unknown glossary id "${g}"`);

    // pros/cons presence
    const prosCount = [...itemsBlock.matchAll(/pros:\s*\[/g)].length;
    const consCount = [...itemsBlock.matchAll(/cons:\s*\[/g)].length;
    if (prosCount !== itemIds.length || consCount !== itemIds.length) errors.push(`comparison ${slug}: pros/cons count mismatch`);

    comparisonSummary.push(`${slug}: ${itemIds.length} items, ${critIds.length} criteria, ${rowCritIds.length} rows`);
  }
}

console.log('Protocols known:', protocolSlugs.size, '| Glossary terms:', glossaryIds.size);
console.log('Scenarios:', scenarioSlugs.length, scenarioSummary);
console.log('Comparisons:', comparisonCount, comparisonSummary);
console.log(errors.length ? 'ERRORS:\n' + errors.join('\n') : 'No data errors found');
process.exit(errors.length ? 1 : 0);
