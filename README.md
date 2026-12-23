# Spinout radar

A sourced screen of AI university spin-offs in Germany, the Netherlands and London. Each company is scored against one stated thesis, and every fact links to the page it came from.

**[Open the live page](https://suhrckemanuel-del.github.io/spinout-radar/)** · [Memos](memos/) · [Data](data/companies.csv)

![The live page: three companies in detail, then a filterable table of every company in scope](docs/img/screen.png)

## The result

260 candidates screened, 119 in scope: 43 in London, 40 in Germany and 36 in the Netherlands. Three companies in detail:

| | Company | Region · origin | In short |
|---|---|---|---|
| 1 | **Cascader** | London · UCL Institute of Ophthalmology and Moorfields | Topcon Healthcare, which co-founded the company, led its seed round, announced in September 2026; the amount is not disclosed. [Memo](memos/cascader.md) |
| 2 | **Validaitor** | Germany · KIT | KIT calls it its spin-off and has taken a stake; Bitdefender Voyager Ventures and EnBW New Ventures are among the other investors. [Memo](memos/validaitor.md) |
| 3 | **Genow** | Germany · TU Darmstadt | High-Tech Gruenderfonds led a EUR 1.65M seed round, with BMH and angel investors, announced in August 2025. [Memo](memos/genow.md) |

Each memo covers what the sources say, a reading of them, the key risks and what would change the picture. The Cascader memo adds an illustrative return case.

## Thesis

> AI spin-offs from research universities in Germany, the Netherlands and London that are still early enough for a seed or Series A investor, judged on how deep the research is and whether anyone outside the lab is paying attention, not on how much money they have raised.

In scope: AI is the core product; founded 2018 or later; comes out of a university or public research institute in the region; independent and no later than Series A. 141 companies were screened out. Only that number is published, not the list.

## How it works

```
data/companies.json   one record per company: facts, scores 0-3, the reason for each score, sources
config/thesis.json    the thesis, the three criteria and their weights, the three shown in detail
src/verify.mjs        opens every source link; checks it loads and names the company
src/score.mjs         weights the scores, ranks, writes data/companies.csv and the page data
docs/                 the static page served by GitHub Pages
```

| Criterion | Weight | 3 means |
|---|---|---|
| Research depth | 35% | Formal spin-off with a named lab, professor or paper |
| Proof of use | 35% | A strategic or corporate investor, or named customers |
| Room to enter | 30% | Pre-seed or seed under about EUR 10M |

The weights are in one file. Change them and run `npm run score` to see the ranking move.

Run it yourself (Node 18 or later, no dependencies):

```
npm run build      # check every source link, then score
```

## Rules the data follows

- Public sources only: university and incubator pages, press releases, investor announcements, start-up press.
- A fact without a source is left out. Missing founding years and round sizes stay empty.
- Where sources disagree (a company founded in 2021 according to the company register and in 2023 according to its own press release), the record says so instead of picking one.
- Company claims are marked as company claims.
- The source check runs on every build. On 22 December 2026, 315 of 321 links loaded and named the company. Four of the other six belong to Dutch start-up directories that block automated reading, and two load without naming the company. All six are flagged on the page.

## Limits

- Scores are judgements from public sources, not company data. A quiet company with real customers scores low on proof.
- The top companies were researched more deeply than the rest, so a score reflects what was found, not everything there is. When five other companies on 88 were searched as hard as the three shown in detail, one rose to 100 and one came close.
- Dutch companies are harder to confirm. Several more were left out of the screen altogether because the directory that covers them blocks automated reading.
- 34 of the 119 companies have no confirmed founding year. For 32 of them the 2018 rule is therefore not confirmed; for the other two, sources disagree on the year but every year given is after 2018. The notes say which.
- Three regions, 119 companies in scope. The top of the list is crowded: many companies share the same score, so the exact rank inside a tie means little. This is a screen, not a full market map.

## Built with

Built by Manuel Suhrcke with AI agents (Claude). Research and scoring were done by the agents and checked on a sample. Licence: MIT.
