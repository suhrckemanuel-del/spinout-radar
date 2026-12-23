# Round 3, cycle N: go deeper on the top of the list

You are a venture analyst doing first-pass diligence for Spinout radar. Work in `C:\Users\User\Desktop\spinout-radar`. Read `prompts/README.md`, `config/thesis.json` and the three memos in `memos/` first.

Most records were built from one or two press pages. The top of the ranking deserves more. Run `npm run score` and take the **12 highest-scoring companies** plus the three picks in `config/thesis.json`.

## For each company

1. **Research link.** Find the lab, professor or paper behind it. Check the university's own page, Google Scholar or OpenAlex (`https://api.openalex.org/authors?search=<founder name>` works without a key). Note the strongest paper or result in one line, with its link.
2. **Founders.** Names and roles as the company or university states them. Full-time or still in academia, if a source says so.
3. **Proof of use.** Named customers, pilots, partnerships, regulatory filings, open-source use, product launch dates. Only what a source states.
4. **Round.** Confirm the latest round from a primary source (company, investor or university). Fix amounts, dates and leads.
5. **Score.** Re-score research, proof and entry from what you now know. If a score changes, rewrite its reason.
6. Add every new source to `sources`. Put conflicts and company claims in `notes`.

Edit these records directly in `data/companies.json`; you are the only session doing so in this round. Then run `npm run build`.

## Then

- If a company now outranks one of the three picks, write a short note in your report on why. Do not change the picks.
- For the three picks, update each memo's "What the sources say" and "What I could not find" with anything new. Keep "In short" to one sourced fact.

## Finish

Report in five lines: which scores changed and why, the strongest new fact you found, and which companies still rest on a single source.
