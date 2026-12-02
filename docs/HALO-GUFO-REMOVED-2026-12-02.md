# Gufo removed from Halo (December 2, 2026)

Owner decision, December 2, 2026: delete the Gufo trial from Halo and clean up what pointed to it.

## What was removed

- The Gufo install folder `C:\Gufo` (Gufo Windows release `windows-2026-10-03`, the Qwen3.8 27B UD-Q4_K_XL model and its DFlash2 draft model, and three `.cmd` start/stop files). About 18 GB. The delete cannot be undone.
- The `gufo` provider (two model entries, `halo-gufo-qwen38-27b-q6` and `halo-gufo-qwen38-27b-q4-dflash2`) from the live Web profile `C:\Users\scott\.dsh-stock\profiles\web\cordis.patch.yml` and from the live Desktop profile `C:\Users\scott\Documents\Codex\2026-09-25\dsh-desktop-eval\home\profiles\desktop\cordis.patch.yml`. Each file lost 41 lines. No other value changed: a YAML parse of each new file equals the old file with only that provider removed.
- In this repository: the same `gufo` provider block in `stack/stock-dsh/web-profile/cordis.patch.yml` and `stack/desktop-tuning/cordis.patch.yml`, and the start/stop scripts in `stack/gufo-windows` (`Start-Gufo.ps1`, `Stop-Gufo.ps1`, three `.cmd` files).

## What was kept

- `stack/gufo-windows/evidence/` and all October 2026 Gufo documents. They are history.
- The port 8080 checks in `stack/stock-dsh/model-startup-preflight.mjs`. They refuse an Ollama or LM Studio local route only when a server answers on port 8080, so they do nothing when Gufo is absent. The `--gufo-start` option is now unused.
- Copies of both live profiles from before the edit: `C:\Users\scott\Documents\DSH-live-backup-2026-12-01\gufo-removal-2026-12-02`.

## Checks and limits

- Before the delete: no Gufo process, nothing listening on port 8080, no scheduled task or service for Gufo.
- The Q6 entry was already unusable: its model file `C:\Users\scott\.lmstudio\models\lmstudio-community\Qwen3.8-27B-GGUF\Qwen3.8-27B-Q6_K.gguf` was missing.
- After the edits: Web (port 3080) and Mission Control (port 3090) still answered. Web and Desktop were not restarted, and the model lists were not looked at in the app, so the pickers were not checked.
- The live Web clone at `C:\Users\scott\Desktop\Code\dsh-halo-research` is on an older branch. Its copies of the `stack/gufo-windows` scripts and of the two repository profiles were not changed.
- Older documents still describe Gufo as installed. They are dated records and were not rewritten.
