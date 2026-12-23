# Round 4, cycle N: adversarial review

You did not build this. Review it as a sceptical VC associate who will be embarrassed if one fact is wrong. Work in `C:\Users\User\Desktop\spinout-radar`. Read `prompts/README.md` and `config/thesis.json`.

## Check, in this order

1. **Facts.** Pick 15 records at random plus the three picks. For each, open every source and check every field against it. Count the errors.
2. **Scope.** Find any record that should be excluded: acquired, past Series A, founded before 2018, AI only a feature, no real university link. Search for news from the last six months on each pick: a new round or an acquisition changes the screen.
3. **Consistency.** Compare scores across similar companies. List any that break the scales in `config/thesis.json`.
4. **Memos.** Check every sentence in `memos/` against its source. Check the return case arithmetic.
5. **Page.** Run `npm run build`, serve `docs/` locally (for example `npx http-server docs -p 8731`), and look at it at 1440 and 390 pixels wide. Filters, sorting, row details, links. No console errors.
6. **Rules.** No em dashes, no marketing language, no unsourced numbers, no client or employer material, no keys. The README numbers match the data.

## Then

Fix what is clearly wrong (a wrong fact, a broken link, a scope error) and record each fix. List what needs Manuel's judgement without changing it.

Write `eval/review-rN.md`: errors found per check, what you fixed, what is left for Manuel, and an error rate (errors per facts checked).

## Do not

Change the thesis, weights or picks. Push or publish.

## Finish

Report in five lines: the error rate, the worst error, what you fixed, and whether this is ready to publish.
