# MIT license added to DSH Halo

Date: December 2, 2026

## Decision

Scott chose the MIT license for this repository on December 2, 2026.

## What changed

- `LICENSE` added: MIT, "Copyright (c) 2026 Scott Converse". Commit `170ad4d1`.
- `README.md` rewritten to state the MIT license. Commit `170ad4d1`.
- `site/index.html` site text updated to match. Commit `7d4f5d1c`.
- `site/DESIGN.md` design text updated to match. Commit `7d4f5d1c`.
- `site/README.md` and this record added, linked from `docs/HISTORY.md`. Commit "docs: record the MIT license change".

## Left as history

Two older lines still say the repo had no license. They are historical records and were not edited:

- `docs/history/old-archive/POSTMORTEM.md:240`
- `evidence/dgx-spark-recovered.txt:4203`

## Scope

Only this repository's own files are MIT-licensed. The upstream DeepSeek Harness and the bundled components and models keep their own licenses.

## Verification

- `LICENSE` SHA-256: `9EE256EF67945F8380492E847E5079768E345B815A081061698460E1E6BEDCE2`.
- `git grep -n -i -E "no root (repository )?license|permissively" -- site README.md` prints nothing.
