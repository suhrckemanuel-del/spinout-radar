// Score every company against config/thesis.json and write the ranked data.
// Output: data/ranked.json, data/companies.csv, docs/data.js
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(`../${p}`, import.meta.url), 'utf8'));
const write = (p, s) => writeFileSync(new URL(`../${p}`, import.meta.url), s);

const thesis = read('config/thesis.json');
const companies = read('data/companies.json');
// The screened-out list stays local. Only its size is published, in data/excluded-count.json.
if (existsSync(new URL('../data/excluded.json', import.meta.url))) {
  write('data/excluded-count.json', JSON.stringify({ count: read('data/excluded.json').length }) + '\n');
}
const excludedCount = read('data/excluded-count.json').count;
const checks = existsSync(new URL('../data/source-check.json', import.meta.url)) ? read('data/source-check.json') : {};

const keys = Object.keys(thesis.criteria);
const totalWeight = keys.reduce((a, k) => a + thesis.criteria[k].weight, 0);

const ranked = companies
  .map((c) => {
    const weighted = keys.reduce((a, k) => a + thesis.criteria[k].weight * c.scores[k], 0);
    const score = Math.round((weighted / (3 * totalWeight)) * 100);
    const sourceStatus = c.sources.map((url) => ({ url, ...(checks[url] || { status: 'unchecked' }) }));
    return { ...c, score, sourceStatus };
  })
  // Ties break on research depth, then on the number of sources.
  .sort((a, b) => b.score - a.score || b.scores.research - a.scores.research || b.sources.length - a.sources.length)
  .map((c, i) => ({ ...c, rank: i + 1 }));

write('data/ranked.json', JSON.stringify(ranked, null, 2));

const cols = ['rank', 'name', 'region', 'institution', 'founded', 'niche', 'link', 'stage', 'last_round', ...keys, 'score', 'one_line', 'sources', 'notes'];
const esc = (v) => {
  const s = v == null ? '' : String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const rows = ranked.map((c) => cols.map((k) => esc(keys.includes(k) ? c.scores[k] : k === 'sources' ? c.sources.join(' ; ') : c[k])).join(','));
write('data/companies.csv', [cols.join(','), ...rows].join('\n') + '\n');

if (!existsSync(new URL('../docs', import.meta.url))) mkdirSync(new URL('../docs', import.meta.url));
write('docs/data.js', `window.RADAR = ${JSON.stringify({ thesis, ranked, excludedCount, checked: Object.values(checks).map((c) => c.checked).sort().pop() })};\n`);

console.log(`Scored ${ranked.length} companies, ${excludedCount} excluded.`);
for (const c of ranked.slice(0, 5)) console.log(`${String(c.rank).padStart(2)}. ${c.name.padEnd(22)} ${c.score}  (${keys.map((k) => c.scores[k]).join('/')})`);
