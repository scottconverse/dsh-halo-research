# Qwen4 runaway-thinking test: what causes the J2 failures (December 5, 2026)

On December 5, 2026, six runs of the tuned Qwen4 setup (M3) went at the same
pinned TypeScript job as the [fair model test](../qwen4-fair-model-test-2026-12-05/README.md),
changing one setting at a time, to find why M3 failed that job 3 times out of 3.
Every number below is copied from [results-cause.csv](results-cause.csv). The
task spec is pinned in the fair-test folder as
[kv-ledger-spec.md](../qwen4-fair-model-test-2026-12-05/kv-ledger-spec.md).

## The question

In the fair test, every M3 J2 run had one assistant message that hit exactly the
16,384-token per-response cap, spent almost entirely on thinking, and no run
wrote code. A second coding agent harness on the same machine, using the same server
preset, had built the same project from a looser task text. The question was which difference made the
difference: the task text, the sampling settings, or the output cap.

## What the other harness sends

Read from its installed source (read only). It sends to the same server preset:

- `max_tokens` 32,000 (its default output limit was not overridden).
- `reasoning_effort` low.
- No temperature, top_p, top_k, min_p, presence or repeat fields, so the server
  defaults apply.

Its logged run for that job had 43 assistant messages, 16,534 thinking characters
in total, 5,714 at most in one message, and a largest single answer of 15,579
output tokens. It never reached its own cap.

DSH, by contrast, sent `max_tokens` 16,384, the same `reasoning_effort` low, and
the live sampling values (temperature 1, top_p 0.95, top_k 20, min_p 0,
presence 0, repeat 1) through a sampling plugin.

## The variants

- **V1 loose task.** The other harness's shorter, looser task text, everything
  else as M3. Three runs. The loose task is not the pinned spec, so no hidden
  score applies.
- **V2 no sampling plugin.** The pinned task, with the sampling plugin off so
  the llama-server defaults apply, as in the other harness. Two runs.
- **V3 larger output cap.** The pinned task, with `maxTokens` raised to 65,536
  (context stays 65,536). One run.

Each run used the same server binary, the same Qwen4 weight blob and the same
fast server flags as M3, on its own `llama-server` and its own model port. Load
time is outside the stopwatch. Each run had a 60-minute cap; none timed out.
Every row has `session_models` = `qwen4-35b-a3b-fast` and `void` = 0, so no other
model ran.

## Results

| variant | run | wall min | own tests | hidden score | largest single answer (tokens) | largest thinking (chars) | assistant messages | runaway |
|---|---|---|---|---|---|---|---|---|
| V1 loose task | r1 | 5.3 | none | (not scored) | 16,384 | 61,518 | 1 | yes |
| V1 loose task | r2 | 17.4 | pass=66 fail=0 | (not scored) | 8,898 | 26,706 | 35 | no |
| V1 loose task | r3 | 15.8 | pass=77 fail=0 | (not scored) | 4,813 | 18,479 | 44 | no |
| V2 no sampling | r1 | 6.1 | none | 0/43 | 16,384 | 64,830 | 2 | yes |
| V2 no sampling | r2 | 8.7 | none | 0/43 | 16,384 | 64,195 | 2 | yes |
| V3 cap 65,536 | r1 | 21.8 | pass=67 fail=4 | 43/43 | 29,123 | 108,063 | 12 | yes |

"Runaway" means at least one assistant message reached 16,000 output tokens or
more. "Own tests" is the result of the project's own test command in the
workspace after the run. The hidden score is the 43-check black-box grader from
the fair test, run only on the pinned-spec variants.

## Reading

- **The output cap is the likely main cause (one run).** V3, with the cap raised
  to 65,536, passed all 43 hidden checks. Its largest single answer was 29,123
  output tokens, so under the 16,384 cap that answer would have been cut off.
  The thinking was still long (108,063 characters at most in one message), so
  the run still counts as runaway; it fit only because the cap was larger. Its
  own tests had 67 passes and 4 failures.
- **Turning off the sampling plugin did not help.** Both V2 runs still ran away
  and scored 0/43, so the live sampling values were not the cause.
- **The looser task text helped in 2 of 3 runs.** V1 r2 and r3 wrote code and
  their own tests passed (66 and 77 checks, 0 failures). V1 r1 still ran away.
  The loose task has no hidden score, so these are not passes on the pinned
  spec.

Plain reading: the per-answer output cap of 16,384 tokens is the likely main
reason M3 failed J2 in the fair test. This rests on one V3 run. The other
harness also used a different system prompt and tools, which this test did not
change. Changing sampling alone did not fix it. A shorter,
looser task reduces the chance but does not remove it.

## What was not changed

Nothing in the live DSH setup was changed by this test. The live output cap was
not changed. The live profiles, plugins, model lists and defaults were not
touched. All test runs used their own isolated home, profile copies and model
server.

The first batch of runs died at 18:38 local on December 5 with no crash, power
or cap cause found; it was resumed once and finished. The run logs and the
death-cause checks stay in the local test workdir, which is not in this repo.

## Limits

- **V3 is one run only.** A single 43/43 shows the larger cap can work; it does
  not prove it always will.
- V1 has three runs and V2 has two. One machine, one model, one task.
- The loose task was not graded by the hidden 43-check grader, so V1 r2 and r3
  show that code was written and the project's own tests passed, not that the
  hidden checks would pass.
- The other harness's numbers come from one logged run, not a repeatable test.
- The cause of the 18:38 batch death was not found. The evidence ruled out an
  application crash, an OS power event, a model or server failure, and the
  run cap, but no direct cause was identified.
- This record does not change the live configuration, the installer or the
  fair-test results.
