# Qwen4 fair model test: four setups, two jobs (December 5, 2026)

On December 5, 2026 four local-model setups were run through the same DSH
harness on one machine, to answer one question: does Qwen4 pass the same two
coding jobs as the current local default, Qwen3.8 27B, when both get the same
DSH settings? All numbers below are copied from [results.csv](results.csv),
[results-m3.csv](results-m3.csv) and the run metrics. The task spec for J2 is
pinned here as [kv-ledger-spec.md](kv-ledger-spec.md) so it can be rerun.

Follow-up: a later December 5, 2026 test changed the answer limit, task text and sampling one at a time; see the [runaway-thinking test](../qwen4-cause-test-2026-12-05/README.md).

## Question

M1 (Qwen4 in Ollama) against M2 (Qwen3.8-27B in LM Studio, the live startup
default), then Qwen4 on a tuned `llama-server` (M3, M4) to see whether the
server settings, not the model, explained the failures.

## Setup

- DSH `0.2.2-rc.5`, headless, with an isolated `DSH_HOME` (`home\` in the test
  workdir). Live DSH homes were not used.
- Context 65536 for every row (`ctx_proven=yes`, `n_ctx=65536`), reasoning
  effort `low`, `maxTokens` 16384 per response. The same sampling for every
  setup: the live `qwen27-sampling` values `temperature 1, top_p 0.95,
  top_k 20, min_p 0, presence_penalty 0, repeat_penalty 1`, proven per model
  by the plugin's `last-request.json`.
- Caps: J1 30 min, J2 60 min. No run timed out (`timed_out=0` in all rows).
- **J1** = the canary task (a Flask notes app, single `app.py`), graded by the
  existing DSH grader, 7 checks.
- **J2** = the pinned [kv-ledger spec](kv-ledger-spec.md) (TypeScript, Bun),
  graded by a hidden 43-check black-box grader. Grader self-test: reference
  tree 43/43, empty tree 0/43.
- Two fairness fixes before the scored batch: one sampling plugin applied to
  both models, and a `session_models` check that marks a run VOID unless every
  assistant message came from the model under test (plus the `/api/ps` cloud
  check).

| Setup | Server | Model id and flags |
|---|---|---|
| M1 | Ollama `127.0.0.1:11434` | `item19-qwen4-ctx64k`, a metadata-only alias of `hf.co/bartowski/Qwen4-35B-A3B-GGUF:Q4_K_M` (digest `9dda28810fed`, weight blob `e460b427a027`, 37.3 GB (37,308,182,816 bytes)) |
| M2 | LM Studio `127.0.0.1:1234` | `halo/qwen3.8-27b-q4km`, sha256 `e00082f779fa…43e520`; the live DSH startup default |
| M3 | `llama-server` b13004 (Vulkan, `-ngl 99`) on `127.0.0.1:11437` | `-fa on -c 262144 -b 2048 -ub 2048 -np 1 -ctk f16 -ctv f16 --spec-type draft-mtp --spec-draft-n-max 2`, alias `qwen4-35b-a3b-fast` |
| M4 | same as M3 | same flags plus `--reasoning-budget 2048`, alias `qwen4-35b-a3b-fast-rb2048` |

M3/M4 ran the same Qwen4 weight blob as M1 (37,308,182,816 bytes, SHA-256 first
12 hex `e460b427a027`). Server load is outside the stopwatch; `load_s` in the
notes runs 30.7–73.3 s.

## Four setups side by side

| Setup | J1 passes | J2 passes | total checks | J1 wall mean / range (min) | J2 wall mean / range (min) |
|---|---|---|---|---|---|
| M1 Qwen4 Ollama | 3/3 | 3/3 | 150/150 | 0.77 (0.6–0.9) | 22.60 (16.9–25.6) |
| M2 Qwen3.8 27B LM Studio | 2/3 | 0/3 | 14/150 | 4.93 (3.8–5.7) | 26.27 (22.7–28.1) |
| M3 llama.cpp, fast preset | 3/3 | 0/3 | 21/150 | 0.50 (0.4–0.6) | 7.23 (6.7–7.8) |
| M4 llama.cpp, same + `--reasoning-budget 2048` | 3/3 | 2/3 | 110/150 | 0.63 (0.5–0.7) | 22.03 (20.8–22.8) |

M1 passed all six runs (150 of 150 checks). M2 passed two of six (14 of 150).
Caveat on those numbers: one machine, 3 runs per job, a 16,384-token answer
limit. M1 was also faster on J1 (mean 0.77 min against M2's 4.93) and on J2 (22.60
against 26.27). M2's J2 runs did not fail on wrong code: each stopped after two
assistant turns, spent the 16,384-token per-response cap on reasoning, and wrote
no project files.

## M1 and M2: all 12 scored rows

| run_id | setup | score | wall min | output tokens | tool calls | peak context | void | contended | session_models |
|---|---|---|---|---|---|---|---|---|---|
| m1-j1-r1 | M1 | 7/7 | 0.8 | 1123 | 6 | 8562 | 0 | no | item19-qwen4-ctx64k |
| m2-j1-r1 | M2 | 7/7 | 5.7 | 5351 | 8 | 12990 | 0 | no | halo/qwen3.8-27b-q4km |
| m1-j2-r1 | M1 | 43/43 | 16.9 | 27953 | 66 | 38266 | 0 | no | item19-qwen4-ctx64k |
| m2-j2-r1 | M2 | 0/43 | 28 | 16423 | 2 | 26602 | 0 | no | halo/qwen3.8-27b-q4km |
| m1-j1-r2 | M1 | 7/7 | 0.9 | 1242 | 2 | 8315 | 0 | no | item19-qwen4-ctx64k |
| m2-j1-r2 | M2 | 0/7 | 3.8 | 3290 | 2 | 10852 | 0 | no | halo/qwen3.8-27b-q4km |
| m1-j2-r2 | M1 | 43/43 | 25.3 | 32444 | 76 | 41084 | 0 | no | item19-qwen4-ctx64k |
| m2-j2-r2 | M2 | 0/43 | 28.1 | 16464 | 2 | 26643 | 0 | no | halo/qwen3.8-27b-q4km |
| m1-j1-r3 | M1 | 7/7 | 0.6 | 757 | 2 | 8176 | 0 | no | item19-qwen4-ctx64k |
| m2-j1-r3 | M2 | 7/7 | 5.3 | 4752 | 2 | 12314 | 0 | no | halo/qwen3.8-27b-q4km |
| m1-j2-r3 | M1 | 43/43 | 25.6 | 35548 | 58 | 36435 | 0 | no | item19-qwen4-ctx64k |
| m2-j2-r3 | M2 | 0/43 | 22.7 | 16475 | 2 | 26653 | 0 | no | halo/qwen3.8-27b-q4km |

## M3 and M4: all 12 scored rows

| run_id | setup | score | wall min | output tokens | tool calls | peak context | max msg output tok | max msg reasoning chars | void | contended | session_models |
|---|---|---|---|---|---|---|---|---|---|---|---|
| m3-j1-r1 | M3 | 7/7 | 0.4 | 781 | 2 | 8216 | 565 | 139 | 0 | no | qwen4-35b-a3b-fast |
| m4-j1-r1 | M4 | 7/7 | 0.7 | 2093 | 2 | 9534 | 1843 | 4839 | 0 | no | qwen4-35b-a3b-fast-rb2048 |
| m3-j2-r1 | M3 | 0/43 | 6.7 | 16667 | 6 | 26776 | 16384 | 63563 | 0 | no | qwen4-35b-a3b-fast |
| m4-j2-r1 | M4 | 43/43 | 22.8 | 45279 | 62 | 61483 | 6079 | 8725 | 0 | no | qwen4-35b-a3b-fast-rb2048 |
| m3-j1-r2 | M3 | 7/7 | 0.5 | 850 | 2 | 8285 | 570 | 137 | 0 | no | qwen4-35b-a3b-fast |
| m4-j1-r2 | M4 | 7/7 | 0.5 | 1056 | 2 | 8497 | 801 | 730 | 0 | no | qwen4-35b-a3b-fast-rb2048 |
| m3-j2-r2 | M3 | 0/43 | 7.2 | 16430 | 2 | 26481 | 16384 | 66518 | 0 | no | qwen4-35b-a3b-fast |
| m4-j2-r2 | M4 | 3/43 | 22.5 | 46243 | 56 | 59406 | 4858 | 8836 | 0 | no | qwen4-35b-a3b-fast-rb2048 |
| m3-j1-r3 | M3 | 7/7 | 0.6 | 793 | 2 | 8228 | 516 | 232 | 0 | no | qwen4-35b-a3b-fast |
| m4-j1-r3 | M4 | 7/7 | 0.7 | 1877 | 2 | 9318 | 1247 | 2278 | 0 | no | qwen4-35b-a3b-fast-rb2048 |
| m3-j2-r3 | M3 | 0/43 | 7.8 | 16427 | 2 | 26478 | 16384 | 65066 | 0 | no | qwen4-35b-a3b-fast |
| m4-j2-r3 | M4 | 43/43 | 20.8 | 45450 | 60 | 60428 | 5849 | 8499 | 0 | no | qwen4-35b-a3b-fast-rb2048 |

## Why the failed runs failed

**M2 J2, all three runs (0/43).** Each run had two assistant messages and only
two `read` tool calls; output was 16,423 / 16,464 / 16,475 tokens, just above
the 16,384 per-response cap. The second message was exactly 16,384 output
tokens in all three runs and almost all of it was reasoning (59k–63k reasoning
characters). No file was written, so the grader found no `KvLedger` and every
check failed.

**M2 J1 r2 (0/7).** The grader produced no RESULT line: `app.py` did not start.
Line 3 was `from flask import Flask, request, redirect, url_for, escape`.
`escape` no longer exists in the installed Flask 3.1.3 (`ImportError: cannot
import name 'escape' from 'flask'`), so all 7 checks failed. The other two M2 J1
runs passed 7/7.

**M3 J2, all three runs (0/43).** Each ended with one assistant message at
exactly the 16,384-token cap, almost all reasoning (63,563–66,518 chars), and
wrote no code files, so 32 of 43 checks threw `undefined is not a constructor
(evaluating 'new KvLedger(wal)')` and all 43 failed.

**m4-j2-r2 (3/43).** Here the model did write code and made 56 tool calls, but
30 of 43 checks threw `path.dirname is not a function`, including c01–c30; only
c31, c32 and c42 passed. In `src\wal.ts` the module imports `node:path` at line
2 and the constructor parameter is also named `path`, which shadows it:

```
2:  import * as path from "node:path";
40:  constructor(path: string) { ... const dir = path.dirname(path); }
```

The other two M4 J2 runs (m4-j2-r1, m4-j2-r3) passed 43/43.

## Fairness evidence

- **Zero void runs:** `void=0` in all rows.
- **No other model ran:** `session_models` is exactly the model under test in
  every row. No cloud model was seen (`cloud_models_seen` empty, or only the M1
  alias tag).
- **No contention:** `contended=no` in every row.
- **Live DSH untouched:** live session counts before and after were unchanged
  (`.dsh-stock` 111, `.dsh` 2, desktop-eval home 87). All test sessions were
  written under the isolated `home`.
- **Runs that did not count** (kept in the workdir, not scored): `results-proof.csv`
  (two `proof=1` rows); `results-prefix-void.csv` (one row before the fixes, no
  `session_models` column); `results-proof-before-fix.csv`; `runs\m2-j1-r1-loadfail`
  (model load failure, `void=True`); `runs\m2-j1-r1-proof-before-fix`;
  `results-m3-proof.csv` (both J1, 7/7, void=0).

## Speed re-test: ours against the other session's

Same five configs, same port 11499, one server at a time. Ours from
`tuned\bench\res_*.json` and `bench_run.log`; "theirs" is an earlier separate
local benchmark run on the same machine, from `tuned\bench\theirs.json`. Both
sets of raw files are in the local test folder
(`C:\Users\scott\dsh-item19-model-test-2026-12-04`), not in this repo. Percent
is ours against theirs.

| config | text t/s ours / theirs | code t/s ours / theirs | PP t/s ours / theirs | par4 agg ours / theirs |
|---|---|---|---|---|
| baseline | 47.8 / 47.3 (+1.1%) | 47.8 / 47.7 (+0.2%) | 1153.6 / 1071.4 (+7.7%) | 45.0 / 44.5 (+1.1%) |
| MTP 2 | 58.9 / 58.5 (+0.7%) | 68.2 / 66.9 (+1.9%) | 1038.8 / 1020.7 (+1.8%) | 64.0 / 65.2 (-1.8%) |
| batch 2048 | 46.2 / 47.7 (-3.1%) | 47.3 / 47.8 (-1.0%) | 1267.4 / 1282.7 (-1.2%) | 43.5 / 44.4 (-2.0%) |
| -np 4 | 47.6 / 47.9 (-0.6%) | 47.7 / 47.9 (-0.4%) | 1116.8 / 1136.1 (-1.7%) | 106.7 / 87.9 (+21.4%) |
| all together | 57.8 / 58.2 (-0.7%) | 64.2 / 66.2 (-3.0%) | 1104.8 / 1140.6 (-3.1%) | 65.1 / 54.4 (+19.7%) |

Single-request text and code results match within 1–3%; long-prompt PP differs
by up to +7.7% (baseline 1153.6 vs 1071.4). The two double-digit gaps are the
4-request aggregate, where ours is about 20% higher; same machine, binary and
flags, one sample each, so read that as concurrency run-to-run variance.

Per-token generation, llama.cpp is clearly faster than M1 (Ollama):

| model | J1 tokens/s (3 runs) | J2 tokens/s (3 runs) |
|---|---|---|
| M1 | 28.00, 30.90, 27.33 | 27.67, 21.48, 23.32 |
| M3 | 37.73, 38.64, 36.38 | 41.92, 38.20, 35.52 |
| M4 | 51.43, 42.93, 47.64 | 33.22, 34.55, 36.64 |

M4's J2 wall time (mean 22.03) is not shorter than M1's (mean 22.60) even though
it generates tokens faster: it wrote 45,279 / 46,243 / 45,450 output tokens per
J2 run against M1's 27,953 / 32,444 / 35,548, so the higher rate is spent on
more work.

## Thinking length

A direct probe (`tuned\probe-reasoning.json`) sent the same short coding prompt
twice to M3, one sample per effort level: `low` gave 141 reasoning chars / 158
completion tokens, `high` gave 727 / 399. So the server does honour the
per-request `reasoning_effort` field on a short request (high is about 5× low).

In the DSH J2 runs, though, M3 produced a runaway thinking message every time:
the largest message was exactly 16,384 output tokens with 63,563–66,518 reasoning
chars, even at effort `low`. M4's `--reasoning-budget 2048` kept the largest
message to 4,858–6,079 output tokens. M1 (Ollama) also stayed under the cap on
every message (max 29,862 reasoning chars / 8,906 output tokens in J2 r3).

## Where the harness and graders live

The harness (`harness\`), the graders (`graders\`, `graders\kv\grade.ts`), the
run outputs (`runs\`, `tuned\`) and the prompts are in the local test workdir
`C:\Users\scott\dsh-item19-model-test-2026-12-04`, not in this repository, so
this record stays docs and data only. Only the pinned J2 spec is copied here.

## Limits

- One machine, one test. Three runs per model per job.
- Two jobs only: a small Flask canary (J1) and one pinned TypeScript spec (J2).
- M1/M2 ran on different servers, because that is the route DSH would use for
  each: Qwen4 in Ollama, M2 in LM Studio. M3/M4 moved Qwen4 to llama.cpp.
- `maxTokens` 16384 per response penalises a model that does its thinking in one
  long turn. The M2 J2 and M3 J2 failures are exactly that pattern. Qwen3.8 27B
  might do better with a larger answer limit or with thinking off; this test did
  not try either. The result measures these models under this harness
  configuration, not their ceiling.
- Speed numbers exclude model load (the stopwatch starts after the load).
- One `--reasoning-budget` value was tried (2048). The direct reasoning probe is
  one sample per effort level.
- One M1 J1 run (m1-j1-r1) used 6 tool calls (write 2, edit 4); the other two
  used 2. All three passed 7/7.
