// Open every source link and check two things: the page loads, and it names the company.
// Output: data/source-check.json. A source that fails either test is flagged on the page.
import { readFileSync, writeFileSync } from 'node:fs';

const companies = JSON.parse(readFileSync(new URL('../data/companies.json', import.meta.url), 'utf8'));
const jobs = companies.flatMap((c) => c.sources.map((url) => ({ url, name: c.name, former: c.former_name })));
const out = {};

const norm = (s) => s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]/g, '');

async function check({ url, name, former }) {
  try {
    const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(20000), headers: { 'user-agent': 'Mozilla/5.0 (spinout-radar source check)' } });
    const text = norm(await res.text());
    const first = norm(name.split(/[ .(]/)[0]);
    return { status: res.ok ? 'ok' : `http ${res.status}`, names_company: text.includes(norm(name)) || text.includes(first) || Boolean(former && text.includes(norm(former))) };
  } catch (e) {
    return { status: 'unreachable', names_company: false };
  }
}

for (let i = 0; i < jobs.length; i += 6) {
  const batch = jobs.slice(i, i + 6);
  const results = await Promise.all(batch.map(check));
  batch.forEach((j, k) => (out[j.url] = { ...results[k], checked: new Date().toISOString().slice(0, 10) }));
}

writeFileSync(new URL('../data/source-check.json', import.meta.url), JSON.stringify(out, null, 2));
const bad = Object.entries(out).filter(([, v]) => v.status !== 'ok' || !v.names_company);
const total = Object.keys(out).length;
console.log(`Checked ${total} links: ${total - bad.length} load and name the company, ${bad.length} need a look.`);
for (const [u, v] of bad) console.log(`  ${v.status}${v.names_company ? '' : ', company not named'}  ${u}`);
