# Round 2, cycle N: check and merge the new candidates

You are the editor of Spinout radar. Work in `C:\Users\User\Desktop\spinout-radar`. Read `prompts/README.md` and `config/thesis.json` first.

Round 1 sessions have written candidate files to `data/candidates/*-rN.json`. Your job is to make sure only correct, sourced records reach the dataset.

## Steps

1. Run `npm run merge` (dry run) and read `data/candidates/_report.md`.
2. **Spot-check, do not trust.** For every passing record, open its sources with `node src/fetch-text.mjs <url> 8000` and confirm:
   - the university link is stated, not implied (else change `link` to `alumni` or `lab-linked`, or move it to excluded);
   - the round, amount, investors and date match the page word for word;
   - the scores follow the scales in `config/thesis.json`, and each reason matches the source;
   - it is not a near-duplicate of an existing company under another name.
   Fix the record in its candidate file. If you cannot confirm the scope, move it to that file's `excluded` list with the reason.
3. Make scoring consistent across sessions: the three research sessions may have scored differently. Compare similar companies across regions and correct outliers.
4. Run `npm run merge:apply`. This merges passing records and rescores.
5. Run `npm run build` (re-checks every source link) and look at any link that fails.
6. Move the merged candidate files into `data/candidates/merged/` so they are not merged twice.
7. Update the counts in `README.md` (screened, in scope, per region, links checked). The page reads its counts from the data.

## Do not

- Change the thesis, the weights or the three picks. That is Manuel's call; propose changes in your report instead.
- Push or publish.

## Finish

Report in five lines: how many merged, how many you corrected or rejected and why, the new totals per region, and any company that now scores higher than the current picks.
