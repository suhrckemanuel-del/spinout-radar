// Check candidate files from research rounds and merge the ones that pass.
//   node src/merge.mjs            dry run: check data/candidates/*.json, write data/candidates/_report.md
//   node src/merge.mjs --apply    also add passing records to data/companies.json / data/excluded.json
// A record passes when: the shape is right, it is not a duplicate, every score has a reason,
// and at least one source loads and names the company. Failing records stay in their file.
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (p) => JSON.parse(readFileSync(new URL(p, root), 'utf8'));
const apply = process.argv.includes('--apply');
const dir = new URL('data/candidates/', root);
if (!existsSync(dir)) mkdirSync(dir, { recursive: true });

const companies = read('data/companies.json');
// data/excluded.json is local only, so a fresh clone starts without it.
const excluded = existsSync(new URL('data/excluded.json', root)) ? read('data/excluded.json') : [];
const norm = (s) => String(s || '').toLowerCase().normalize('NFKD').replace(/\b(gmbh|b\.?v\.?|ltd|ai|labs?|technologies|the)\b/g, '').replace(/[^a-z0-9]/g, '');
const known = new Map([...companies.map((c) => [norm(c.name), 'in dataset']), ...excluded.map((e) => [norm(e.name), 'already excluded'])]);

const REGIONS = ['Germany', 'Netherlands', 'London'];
const LINKS = ['spin-off', 'lab-linked', 'alumni', 'incubator'];
const STAGES = ['Pre-seed', 'Seed', 'Series A', 'Grant', 'Unknown'];
const KEYS = ['research', 'proof', 'entry'];

function shapeErrors(c) {
  const e = [];
  if (!c.id || !/^[a-z0-9-]+$/.test(c.id)) e.push('id must be lowercase-with-dashes');
  if (!c.name) e.push('name missing');
  if (!REGIONS.includes(c.region)) e.push(`region must be one of ${REGIONS.join(', ')}`);
  if (!c.institution) e.push('institution missing');
  if (!LINKS.includes(c.link)) e.push(`link must be one of ${LINKS.join(', ')}`);
  if (!STAGES.includes(c.stage)) e.push(`stage must be one of ${STAGES.join(', ')}`);
  if (c.founded != null && !(Number.isInteger(c.founded) && c.founded >= 2018 && c.founded <= 2027)) e.push('founded must be null or a year 2018 or later');
  if (!c.one_line) e.push('one_line missing');
  for (const k of KEYS) {
    const s = c.scores?.[k];
    if (!(Number.isInteger(s) && s >= 0 && s <= 3)) e.push(`scores.${k} must be 0-3`);
    if (!c.reasons?.[k]) e.push(`reasons.${k} missing`);
  }
  if (!Array.isArray(c.sources) || !c.sources.length || !c.sources.every((u) => /^https?:\/\//.test(u))) e.push('sources must be a non-empty list of URLs');
  if (JSON.stringify(c).includes('\u2014')) e.push('contains an em dash');
  return e;
}

async function sourceCheck(url, name, formerName) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (spinout-radar source check)' } });
    const text = (await res.text()).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
    const full = String(name).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
    const first = String(name).split(/[ .(]/)[0].toLowerCase().replace(/[^a-z0-9]/g, '');
    const former = String(formerName || '').toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');
    return { url, status: res.ok ? 'ok' : `http ${res.status}`, names_company: text.includes(full) || (first.length > 3 && text.includes(first)) || (former.length > 3 && text.includes(former)) };
  } catch {
    return { url, status: 'unreachable', names_company: false };
  }
}

// Open the sources of six records at a time. The results are used below in file order,
// so the report and the merged data are the same as when checking one record after another.
async function checkAll(records) {
  const results = new Map();
  for (let i = 0; i < records.length; i += 6) {
    await Promise.all(records.slice(i, i + 6).map(async (c) => {
      results.set(c, await Promise.all(c.sources.map((u) => sourceCheck(u, c.name, c.former_name))));
    }));
  }
  return results;
}

const files = readdirSync(dir).filter((f) => f.endsWith('.json') && !f.startsWith('_'));
const report = [`# Merge report (${new Date().toISOString().slice(0, 16).replace('T', ' ')})`, '', apply ? 'Mode: apply' : 'Mode: dry run (add --apply to merge)', ''];
const toAdd = [], toExclude = [], seen = new Set();
let checks = existsSync(new URL('data/source-check.json', root)) ? read('data/source-check.json') : {};

for (const f of files) {
  let list;
  try { list = JSON.parse(readFileSync(new URL(f, dir), 'utf8')); } catch (err) { report.push(`## ${f}`, `Not valid JSON: ${err.message}`, ''); continue; }
  const recs = Array.isArray(list) ? list : list.companies || [];
  const excl = Array.isArray(list) ? [] : list.excluded || [];
  report.push(`## ${f}`, '', '| Company | Region | Result |', '|---|---|---|');
  const results = await checkAll(recs.filter((c) => !String(c.id || '').startsWith('_') && !known.has(norm(c.name)) && !shapeErrors(c).length));
  for (const c of recs) {
    if (String(c.id || '').startsWith('_')) { report.push(`| (note) | | ${c.notes || ''} |`); continue; }
    const key = norm(c.name);
    const errs = shapeErrors(c);
    if (known.has(key)) { report.push(`| ${c.name} | ${c.region} | skipped: ${known.get(key)} |`); continue; }
    if (seen.has(key)) { report.push(`| ${c.name} | ${c.region} | skipped: duplicate in this batch |`); continue; }
    if (errs.length) { report.push(`| ${c.name || '?'} | ${c.region || '?'} | FAIL: ${errs.join('; ')} |`); continue; }
    const res = results.get(c);
    res.forEach((r) => (checks[r.url] = { status: r.status, names_company: r.names_company, checked: new Date().toISOString().slice(0, 10) }));
    const good = res.filter((r) => r.status === 'ok' && r.names_company).length;
    if (!good) { report.push(`| ${c.name} | ${c.region} | FAIL: no source loads and names the company |`); continue; }
    seen.add(key);
    toAdd.push({ ...c, sources: c.sources, notes: c.notes || '' });
    report.push(`| ${c.name} | ${c.region} | pass (${good}/${res.length} sources checked) |`);
  }
  for (const e of excl) {
    const key = norm(e.name);
    if (known.has(key) || seen.has(key) || !e.reason || !/^https?:\/\//.test(e.source || '')) continue;
    seen.add(key); toExclude.push({ name: e.name, region: e.region, institution: e.institution || '', reason: e.reason, source: e.source });
    report.push(`| ${e.name} | ${e.region} | excluded: ${e.reason} |`);
  }
  report.push('');
}

const strip = ({ x_signal, ...c }) => (x_signal ? { ...c, notes: [c.notes, `Signal: ${x_signal}`].filter(Boolean).join(' ') } : c);
report.push(`**${toAdd.length} pass, ${toExclude.length} new exclusions.** In dataset now: ${companies.length} in scope, ${excluded.length} excluded.`);
if (apply && (toAdd.length || toExclude.length)) {
  writeFileSync(new URL('data/companies.json', root), JSON.stringify([...companies, ...toAdd.map(strip)], null, 2));
  writeFileSync(new URL('data/excluded.json', root), JSON.stringify([...excluded, ...toExclude], null, 2));
  writeFileSync(new URL('data/source-check.json', root), JSON.stringify(checks, null, 2));
  report.push(`Merged. Dataset now: ${companies.length + toAdd.length} in scope, ${excluded.length + toExclude.length} excluded. Run \`npm run score\` next.`);
}
writeFileSync(new URL('_report.md', dir), report.join('\n') + '\n');
console.log(report.slice(-2).join('\n'));
