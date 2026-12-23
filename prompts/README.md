# Research cycle: how Claude grows the dataset

Each cycle is four rounds. Every round is a fresh Claude Code session (Opus) opened in this folder (`C:\Users\User\Desktop\spinout-radar`). Paste the round's prompt as the first message, replacing `N` with the cycle number.

| Round | Prompt | Sessions | What it produces |
|---|---|---|---|
| 1. Find | `r1-research-netherlands.md`, `r1-research-london.md`, `r1-research-germany.md` | 3 at once, one per region | `data/candidates/<region>-rN.json` |
| 2. Check and merge | `r2-merge.md` | 1, after all three of round 1 | records merged into `data/companies.json`, `data/candidates/_report.md` |
| 3. Go deeper | `r3-deepen.md` | 1 | the top 12 companies re-researched from primary sources, scores corrected |
| 4. Review | `r4-review.md` | 1, a fresh session | a list of errors found and fixed, page and README numbers updated |

Run cycles until the dataset reaches about 100 companies in scope, with at least 25 per region. Then run round 4 one last time before publishing.

## Rules every round follows

1. **Only sourced facts.** Every fact in a record comes from a URL in its `sources`. No source, leave the field empty (`null` or `""`). Never guess a founding year, amount or investor.
2. **Spin-off status needs proof.** It must come from the university, the founders or credible press. "Founders studied there" means `link: "alumni"`.
3. **Company claims are labelled.** A company's own performance claim goes in `notes` as "company claim".
4. **Conflicts are kept.** If two sources disagree, say so in `notes`; do not pick one.
5. **Writing:** plain words, sentence case, no marketing language, no em dashes.
6. **Do not touch other rounds' files.** Research sessions only write their own candidate file. Only round 2 edits `data/companies.json`.
7. **Nothing is pushed or published.** No git push, no new repos.
8. **Report in five lines** at the end: what was added, what failed, what is still thin.

## Tools a session can use

- Web search (use `extended` mode for hard-to-find spin-offs).
- `node src/fetch-text.mjs <url> [maxChars] [start]` reads a page as text, with links in brackets.
- `npm run merge` checks candidate files without changing anything: shape, duplicates, and whether each source loads and names the company.
- X and LinkedIn cannot be read directly. A search result snippet from x.com or linkedin.com is a lead only: confirm it on another page before using it.

## Record shape

Same as `data/companies.json`:

```json
{
  "id": "lowercase-name-with-dashes",
  "name": "",
  "region": "Germany | Netherlands | London",
  "institution": "university or institute, and the lab if known",
  "founded": null,
  "niche": "Foundation models | AI infrastructure | Robotics | Health and bio | Industrial and manufacturing | Climate and energy | AI safety and compliance | Enterprise software | Other",
  "one_line": "what it does, plain words, max 20 words",
  "link": "spin-off | lab-linked | alumni | incubator",
  "stage": "Pre-seed | Seed | Series A | Grant | Unknown",
  "last_round": "as the source states it",
  "scores": { "research": 0, "proof": 0, "entry": 0 },
  "reasons": { "research": "", "proof": "", "entry": "" },
  "sources": [""],
  "x_signal": "optional: URL, date and one line, as a lead",
  "notes": ""
}
```

A candidate file is either a list of records, or `{ "companies": [...], "excluded": [{ "name", "region", "institution", "reason", "source" }] }` when you also found companies that fail the scope (worth recording so the next round does not look again).

Scoring scales are in `config/thesis.json`. Score from the sources only, one sentence of reason per score.
