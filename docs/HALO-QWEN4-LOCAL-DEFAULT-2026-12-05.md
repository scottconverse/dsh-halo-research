# Qwen4 set as the local default on Halo (December 5, 2026)

On December 5, 2026, after the [Qwen4 fair model test](evidence/qwen4-fair-model-test-2026-12-05/README.md),
Qwen4 on Ollama was added to the live Halo Web and Desktop profiles as the
local default model. The cloud default, the Strata/5070 Ti setup and the
installer were not changed. Live DSH Web/Desktop, Ollama and LM Studio were not
restarted or stopped.

## What changed

1. **Ollama alias** `qwen4-35b-a3b-dsh` (metadata only): `FROM
   hf.co/bartowski/Qwen4-35B-A3B-GGUF:Q4_K_M` plus `PARAMETER num_ctx 65536`.
   The source tag digest starts `9dda28810fed`; no new weights were pulled.
2. **Both profiles, provider `ollama-local`**: a new first model
   `qwen4-35b-a3b-dsh`, name "Qwen4 35B-A3B (Ollama, local default)" with the
   tested settings: contextWindow 65536, maxTokens 16384, input text,
   reasoningEfforts off/low/medium/high.
3. **Web profile only**: the `halo/qwen3.8-27b-q4km` entry was renamed from
   "Qwen3.8 27B Q4_K_M - Halo tuned (startup default)" to "… (backup)". The
   Desktop profile's entry has no "(startup default)" suffix, so there was
   nothing to rename there and it was left as-is.
4. **Desktop profile only**: `ollama-local / qwen4-35b-a3b-dsh` was added to
   `subagent-model-selection-settings.allowedModels`, keeping the existing
   `lmstudio-qwen38 / halo/qwen3.8-27b-q6` entry.
5. **Both sampling plugins** (`qwen27-sampling`): the match logic became a
   per-id expected-URL map, adding `qwen4-35b-a3b-dsh` on route `ollama-local`
   at `http://127.0.0.1:11434/v1`. Sampling values and wrapper code unchanged.
6. **Desktop catalog generator override**: the launcher's
   `Refresh-Desktop-Model-Catalog.ps1` now special-cases `qwen4-35b-a3b-dsh`
   (and its `:latest` tag) and emits the tested entry first in the
   `ollama-local:` list, so a refresh replaces the hand-added entry with an
   identical tested one and cannot duplicate it. All other models are emitted
   exactly as before.

Nothing in the changes names or copies a key or a private credential; the profile
diffs contain only model entries and one `allowedModels` line.

## What did not change

- **Main default is still the cloud model**: `agent-default-model` remains
  `ollama / deepseek-v4.1-flash:1017-cloud` (DeepSeek V4.1 Flash 1017). Qwen4 is
  the local pick, not the agent default.
- **Strata and the 5070 Ti** providers, models and delegation are untouched.
- **Installer**: nothing under `stack/complete-windows/` changed; this is a live
  profile change only, not a packaged one.
- Every other provider, model and file is unchanged.

## When it applies

- **Web**: new sessions pick up the profile change without a restart (the base
  bundle enables `dsh-hmr`, which recomposes the loader on profile patch edits).
- **Desktop**: applies on the next launch. The launcher runs
  `Refresh-Desktop-Model-Catalog.ps1` first, which now emits the tested entry.

## The isolated check

One J1 canary run used an isolated copy of the Web profile (only file paths into
live homes repointed into the test home; `agent-default-model` set to
`ollama-local / qwen4-35b-a3b-dsh` in the copy only). The Ollama preload showed
`65536` context, and the run scored 7/7. Its session log names only
`qwen4-35b-a3b-dsh`, and the copied plugin's diagnostic shows the tested values
went out on the wire (`max_tokens` 16384, `reasoning_effort` low,
`temperature` 1, `top_p` 0.95, `top_k` 20). Live session counts were unchanged
(111 / 2 / 87) and ports were 3080=401, 3090=200 before and after. The check ran
on a copy of the new Web profile in an isolated home; the live profiles were not
run end to end in a live session.

Known limitation: the current Ollama inventory has `inkling-2-mini:latest`,
whose `/api/show` reports a `none` thinking value the original catalog generator
does not handle, so today the generator throws before it writes. That leaves the
Desktop profile untouched (so the qwen4 entry survives) rather than refreshed.
It affects the old and new generator equally and does not change the qwen4
outcome; it is not fixed here.

## How to undo

Backups of the five live files (the two profiles, the two sampling plugins and
the Desktop catalog generator) and the alias Modelfile are in
`C:\Users\scott\Documents\DSH-live-backup-2026-12-01\qwen4-local-default-2026-12-05\`,
with `RESTORE.md`, `BEFORE.sha256` and `AFTER.sha256`. To undo:

1. Copy the five backed-up files back over their live paths (the Web profile and
   plugin under `C:\Users\scott\.dsh-stock\`, the Desktop profile, plugin and
   generator under `C:\Users\scott\Documents\Codex\2026-09-25\dsh-desktop-eval\home\`).
   `RESTORE.md` gives the exact PowerShell and Git Bash commands.
2. Run `ollama rm qwen4-35b-a3b-dsh` to remove the alias (its manifest only; the
   shared weight blobs stay).
3. Verify with `sha256sum` that the Web profile is back to `7a8d2654…` and the
   Desktop profile to `8b51bbc1…`.

Undoing it is easy: copy five files back and remove one alias.
