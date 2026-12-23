// Writes the three round-1 prompts from one template, so they stay identical apart from the region.
// node prompts/_make-research-prompts.mjs
import { writeFileSync } from 'node:fs';

const regions = {
  netherlands: {
    name: 'Netherlands', target: '25',
    places: 'TU Delft, Delft Enterprises, YES!Delft, TU/e and the Eindhoven ecosystem, University of Twente and Novel-T, UvA and UvA Ventures, Amsterdam Academic Ventures, VU Amsterdam, Erasmus (Erasmus Centre for Entrepreneurship), Leiden (LURIS), Utrecht (UtrechtInc), Radboud, Wageningen, Maastricht, the ICAI labs, TNO only where a university co-owns the spin-off.',
    press: 'dutchstartup.ai, Silicon Canals, ioplus.nl, Emerce, Dealroom public pages, university news pages, Graduate Ventures and other Dutch seed funds\' portfolio pages, NWO and RVO grant news.',
    lang: 'English and Dutch (spin-off, uitgesponnen, startup, investering, financieringsronde)',
  },
  london: {
    name: 'London', target: '25',
    places: 'Imperial College London (Imperial Enterprise, Imperial College Innovations, Founders Choice), UCL (UCL Business, UCL Ventures), King\'s College London (King\'s Innovation Catalyst), LSE, Queen Mary, City St George\'s, The Alan Turing Institute, the Francis Crick Institute, Royal Veterinary College only if AI-core.',
    press: 'university news pages, UKTN, Sifted (headlines are enough to find names; confirm on another page), tech.eu, eu-startups, Beauhurst public lists, Innovate UK and ARIA award lists, Creator Fund, Ada Ventures, Episode 1 and other UK seed funds\' portfolio pages, Companies House for founding dates.',
    lang: 'English (spinout, spin-out, spin-off, pre-seed, seed)',
  },
  germany: {
    name: 'Germany', target: '20 more (the region already has 17)',
    places: 'TUM, TUM Venture Labs and UnternehmerTUM, LMU, KIT, RWTH Aachen, TU Berlin, HU Berlin, TU Darmstadt and hessian.AI, Tuebingen and Cyber Valley, Max Planck, Fraunhofer, DFKI, Helmholtz, TU Dresden, Uni Stuttgart, Saarland University and CISPA, Heidelberg, EXIST-funded teams, SPRIND challenge teams.',
    press: 'university and institute news pages, startbase, Gruenderszene, deutsche-startups.de, tech.eu, HTGF portfolio news, Bayern Kapital and other state seed funds\' news, EXIST lists, appliedAI, the German AI startup landscapes.',
    lang: 'English and German (Ausgruendung, Spin-off, KI, Seed-Finanzierung, Finanzierungsrunde)',
  },
};

for (const [key, r] of Object.entries(regions)) {
  writeFileSync(new URL(`r1-research-${key}.md`, import.meta.url), `# Round 1, cycle N: find AI spin-offs in ${r.name}

You are a venture analyst growing Spinout radar, a sourced screen of AI university spin-offs. Work in \`C:\\Users\\User\\Desktop\\spinout-radar\`.

**Read first:** \`prompts/README.md\` (the rules and the record shape), \`config/thesis.json\` (the thesis and scoring scales), and two records in \`data/companies.json\` as examples of the standard.

## Your job

Find at least ${r.target} NEW companies in **${r.name}** that fit the scope:
- AI is the core product, not a feature.
- A spin-off from, or founded out of research at, a university or public research institute in ${r.name}.
- Founded 2018 or later.
- Independent, and no later than Series A.

Skip every company already in \`data/companies.json\` or \`data/excluded.json\`, and every company in other files in \`data/candidates/\`. Check those files before you start and again before you finish.

## Where to look

- **Institutions:** ${r.places}
- **Press and lists:** ${r.press}
- **Search in:** ${r.lang}.
- Work institution by institution. For each, find its spin-off or portfolio list first, then search news for AI spin-offs from it in 2023 to 2026.
- X and LinkedIn snippets in search results are leads only; confirm each on a page you can open.

## How to work

1. Make a long list of names first (aim for twice the target), each with the page where you saw it.
2. For each name, open at least one page with \`node src/fetch-text.mjs <url> 6000\` and confirm: what it does, the university link, the latest round. Use a second source when the first is the company's own site.
3. Write records in the shape from \`prompts/README.md\`. Score each criterion 0 to 3 from the sources, with one sentence of reason.
4. Companies you checked that fail the scope go in an \`excluded\` list with the reason and a source, so nobody checks them again.
5. Save to \`data/candidates/${key}-rN.json\` as \`{ "companies": [...], "excluded": [...] }\`.
6. Run \`npm run merge\` (a dry run that changes nothing) and read \`data/candidates/_report.md\`. Fix every FAIL in your file: a wrong field, or a source that does not load or name the company. Run it again until your records pass.

## Do not

- Edit \`data/companies.json\`, \`data/excluded.json\` or anyone else's candidate file.
- Invent or round numbers. Copy amounts as the source writes them.
- Push, publish or create repos.

## Finish

Report in five lines: how many companies you added and excluded, which institutions gave the most, which you could not cover, and anything you are unsure of.
`);
  console.log('wrote', `r1-research-${key}.md`);
}
