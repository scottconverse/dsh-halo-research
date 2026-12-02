# Halo live state check (December 1, 2026)

A read-only check of the installed Halo Web and Desktop against this repository. No model call, restart, installation or settings change was made. Each statement below was read on Halo on December 1, 2026.

## Versions and defaults

| Item | Value read | Where it was read |
| --- | --- | --- |
| DSH Web | `0.2.2-rc.5` | `version` in the `@deepseek-ai/dsh` package that the running Web process loads from `stack/stock-dsh/node_modules` |
| DSH Desktop | `0.2.2-rc.5` | `package.json` inside the installed `app.asar` |
| Upstream source commit for `dsh-v0.2.2-rc.5` | `9c2670d3bce5275e0d1610272958121af87787bb` | GitHub tag |
| Web default model | Ollama `deepseek-v4.1-flash:1017-cloud`, Low | `agent-default-model` row of the active Web profile |
| Desktop default model | Ollama `deepseek-v4.1-flash:1017-cloud`, Low | `agent-default-model` row of the `desktop` profile |
| Listeners | Web 3080, Mission Control 3090, Ollama 11434, LM Studio 1234, Redlib 18080, XERJ 9200/9202 | Windows listener table |

Web and Desktop are on the same upstream version. The newest upstream prerelease on this date was `v0.2.3-alpha.3`; it was not installed or tested.

`stack/stock-dsh/versions.json` recorded `0.2.1-rc.5` from November 4. It now records the values above. A search of `stack`, `site`, `test`, `bench` and `tuning` on master found no non-Markdown file that names it, so it is treated as a human record.

## Live Web runs from a working copy that differs from master

The Start/Stop Web shortcuts and the running Web process use a clone of this repository on branch `fix/desktop-rc5-upgrade-20261103` at `4d09d508`. That commit is not in master, and the branch is 53 commits behind master `a4556ab2`. That clone had 58 uncommitted files:

- 34 are byte-identical to master.
- 8 differ from master but match content already stored in this repository's Git objects, such as an earlier version or another branch.
- 15 match no stored content. They include `stack/stock-dsh/mission-control/mission-control.mjs`, `stack/desktop-mission-control/dashboard.mjs`, `stack/stock-dsh/fast-first-preset/research-fallback.mjs`, three test files and both `cordis.patch.yml` mirrors.
- 1 (`stack/stock-dsh/package-lock.json`) is not in master.

The 58 files are preserved, unreviewed, on branch `backup/live-halo-working-tree-20261201` (commit `8948cd85`) and in a local copy with a SHA-256 manifest. A secret scan of the snapshot found nothing. The live clone itself was not changed.

Consequence: master is not a description of what live Halo Web runs. Installer releases since November 13 state that they leave the live Halo configuration unchanged; this check confirms the two have diverged. Whether live should move to master, or the 15 differing files should be reviewed and merged first, is an owner decision and was not acted on.

## Shortcuts

| Shortcut | Depends on | State |
| --- | --- | --- |
| DSH Halo Desktop | Launcher scripts and the Desktop DSH home in a dated work folder (`Codex\2026-09-25\dsh-desktop-eval`) | Works; the folder now carries a do-not-delete note |
| Start DSH Web, Stop DSH + Wigolo | Scripts in the live clone's `stack/stock-dsh` | Targets exist. Their icon files (`Codex\2026-09-10\gi\dsh-launcher-icons`) are missing |
| Start/Stop DSH 5070 Ti Worker | `Launch-Worker.ps1` in a dated work folder | Target exists; the folder now carries a do-not-delete note |
| The three shortcuts in `Desktop\DSH Complete` | A PowerShell executable inside a Codex runtime package | That executable path no longer exists, so these shortcuts cannot start |

No shortcut was changed.

The active Web and Desktop profiles also load files from dated work folders: the `halo-5070-worker` folder and a Wigolo checkout under `Codex6-11-10dsh-stack-rc1`. Those folders now carry the same do-not-delete note. The Desktop DSH home itself is inside `Codex6-09-25dsh-desktop-eval`.

## Desktop updater

`resources/app-update.yml` names the `nightly` channel. The updater cache holds one pending file, `deepseek-harness-0.2.1-rc.5-win-x64.exe`, dated November 3, which is older than the installed version. The [November 3 Web record](HALO-WEB-RC5-UPGRADE-2026-11-03.md) says that file arrived after the owner pressed Desktop's update button, so it is a leftover of that manual update. Whether automatic update is enabled was not determined: the profile files and the Desktop log folder were searched and gave no answer.

## Not covered

Model inference, provider sign-in, Mission Control behavior, the content of the 15 differing files, and every isolated installation.
