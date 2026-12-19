# November 19, 2026 — DSH Web rc.5 launcher repair

The standard Web host startup refused the installed profile because it compared private presets with the repository templates. The normal detached launch also called four patch guards that only accepted 0.2.2-rc.1.

The launcher now checks repository presets against the repository mirrors and the eight installed presets against a separate private recovery set. The private mirrors include later insert rows and preserve absolute module paths. If the installed profile is intentionally updated, run `node preset-sync.mjs sync --installed` followed by `node preset-sync.mjs check --installed` from the stock deployment. These commands write or compare recovery copies and read the installed profile. Normal startup only compares. The recovery files are under `runtime-patch-backups/installed-web-presets`.

The frontend, adapter, interrupted-command, and Web fetch guards now validate the reviewed rc.5 pristine sources before accepting or applying the existing transformations. Each guard reconstructed the previously reviewed patch byte for byte, returned a no-op on a second run, and rejected an unrelated change without writing. The pristine upstream files remain in `runtime-patch-backups`.

The normal Web entry point accepts `-NoOpen` for unattended verification. An isolated scheduled task used that entry point and the installed rc.5 runtime. The authenticated page and application script returned HTTP 200, and Mission Control reported the expected source hash. The test used temporary data and disabled model-start hooks. The production task and profile stayed unchanged. The final Chrome handoff and live inference were outside this verification.
