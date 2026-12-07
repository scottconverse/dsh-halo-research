- [Installed configuration/source sync and cross-machine recovery](HALO-DSH-IMPLEMENTATION-2026-11-05-CONFIG-SYNC.md): rc.5 mirrors, exact archive repairs, portable-source pins and library, preserved live state and immutable older ZIPs.

<!-- Shared knowledge library 2026-11-05 -->
- [Shared knowledge library for Web and Desktop](HALO-DSH-IMPLEMENTATION-2026-11-05-KNOWLEDGE.md): two native skills,
  source-linked Markdown, unchanged settings/goals/notes, native-provider acceptance,
  and explicit live-chat/concurrency limits. No agents or automation added.

# DSH Halo history

- [Mission Control not-checked validation, installer 0.1.8 (December 7, 2026)](../stack/complete-windows/README.md). Web Mission Control no longer records a red validation failure when no DSH session can be checked (none open, no route yet, or no session picked). It returns a skipped reply, keeps the last real result, shows an amber "Not checked" line, and keeps the CONFIG light amber. A session that changes mid-check still records the real finding. Desktop's generated dashboard is regenerated from the Web source, and the complete installer is 0.1.8 at release v0.3.23.

- [Local model cleanup (December 6, 2026)](HALO-MODEL-CLEANUP-2026-12-06.md). Deleted 16 unused Ollama models (about 90 GB), the old Qwen Next archive and other leftover model copies, and the LM Studio Qwen 3.8 27B Q6 model with its four virtual names, after removing the live Web and Desktop entries that pointed at them and taking profile backups. Qwen4 and the approved keep-list were not touched; `C:` has 297.8 GB free, `D:` 3,911 GB. Helper-agent choices that named the Q6 now use Qwen4. The shortened pickers were not checked on screen.

- [Qwen4 runaway thinking: output cap test (December 5, 2026)](evidence/qwen4-cause-test-2026-12-05/README.md). Six runs on the fair-test J2 job (three with a looser task text, three with the pinned spec), one setting changed at a time: a raised 65,536-token output cap passed 43/43 in a single run, turning off the sampling plugin did not help (0/43 twice), and a looser task let two of three runs write code with their own tests passing. Plain reading: the 16,384-token per-answer cap was the likely main cause of the fair-test J2 failures (based on one run with the larger cap). Nothing in the live DSH setup changed.

- [Qwen4 fair model test and local default (December 5, 2026)](evidence/qwen4-fair-model-test-2026-12-05/README.md). Four setups, two jobs, hidden 43-check grader: Qwen4 in Ollama passed 150/150 checks, Qwen3.8 27B passed 14/150 (one machine, 3 runs per job, 16,384-token answer limit; Qwen3.8 27B's big-job failures were all that limit being spent on thinking, and a larger limit or thinking off was not tried). [Qwen4 set as the live local default](HALO-QWEN4-LOCAL-DEFAULT-2026-12-05.md) on Web and Desktop, with the cloud main default, Strata and the installer unchanged.

- [Windows installer 0.1.7 needs winget (December 3, 2026)](evidence/complete-windows-0.1.7-clean-sandbox-2026-12-03/README.md). A clean Windows Sandbox image stopped at the PowerShell 7 step and then at the Redlib/Python step, both for missing winget (Windows App Installer). Docs updated; installer unchanged.

- [Old report versions moved (December 2, 2026)](HALO-OLD-REPORT-VERSIONS-MOVED-2026-12-02.md). The 17 old versioned Strix Halo report files moved from the repo root to docs/history/report-versions. The current report stays in the root.

- [MIT license added (December 2, 2026)](HALO-MIT-LICENSE-2026-12-02.md). This repository's own files are now MIT-licensed. README and site text updated to match.

- [Gufo removed from Halo (December 2, 2026)](HALO-GUFO-REMOVED-2026-12-02.md). The Gufo install, its two model entries in Web and Desktop, and its start/stop scripts are gone. October Gufo records are kept as history.

- [Halo live state check (December 1, 2026)](HALO-LIVE-STATE-CHECK-2026-12-01.md). Read-only: Web and Desktop on 0.2.2-rc.5, DeepSeek 1017 Low defaults, live working copy differs from master (snapshot branch), shortcut dependencies. No runtime changes.

- [Mission Control validation and Desktop session controls (November 28, 2026)](HALO-DSH-SESSION-CONTROLS-2026-11-28.md). Carries forward the active-session check, goal stop behavior, rename gestures, and Claude native discovery.

- [TownReporter Clef Flash pilot (November 28, 2026)](evidence/clef-townreporter-2026-11-28/README.md). Installer 0.1.6 adds an opt-in local document-triage tool in Web and Desktop. The Clef 27B run is deferred.

- [Qwen3.5-9B three-PC vision test (November 27, 2026)](evidence/qwen35-9b-vision-2026-11-27/README.md). Identical synthetic image and prompt, seven scored fields, per-phase timing, and unload verification.

- [Qwen3.5-9B on Strix Halo, RTX 5060 Ti, and RTX 5070 Ti (November 27, 2026)](evidence/qwen35-9b-2026-11-27/README.md). Matched 8K and 32K llama.cpp replays, isolated Web and Desktop task times, and evidence for tool use, raw JSON limits, and cleanup.

- [Windows installer 0.1.4 on Blackwell 5060 Ti (November 20, 2026)](evidence/complete-windows-0.1.4-5060ti-2026-11-20/README.md). Published ZIP installed on a second PC after a Redlib path-length failure. Web, Desktop, and both Mission Control views passed headlessly.

- [Web rc.5 normal launcher repair (November 19, 2026)](HALO-DSH-IMPLEMENTATION-2026-11-19-WEB-LAUNCH.md)

- [Windows installer 0.1.3 (November 18)](DSH-COMPLETE-WINDOWS-0.1.3-2026-11-18.md) packages the paired Strata presets, 5070 Ti worker, and lead-only Browse for both hosts.

- [Opt-in Browse companion for Web and Desktop (November 17)](../stack/halo-browse/README.md): isolated headless Chrome for Testing, lead-only MCP tool exposure, copied-profile rollback, and model-free browser verification.

- [Strata paired startup for Web and Desktop (November 17)](evidence/strata-paired-startup-2026-11-17/README.md): full-memory default, optional 32K prefetch, guarded 5070 Ti worker, historical real timings and model-free release verification. [Setup and rollback](../stack/strata-paired/README.md).

- [Qwen Next on Strix Halo and Blackwell (November 17)](evidence/qwen-next-2026-11-17/README.md): report, benchmark evidence and verification.

- [Web and Desktop rc.5 merge (November 4)](HALO-RC5-MERGE-2026-11-04.md): existing verification reused, installer history retained, isolated conflict resolution, no runtime changes or additional tests.

- [Desktop rc.5 installation and visible acceptance (November 3)](HALO-DESKTOP-RC5-UPGRADE-2026-11-03.md): official installer, six retained Halo repairs, optional dependency alignment, preserved goals, one visible cloud/tool check and explicit profile serialization limit.

- [Web rc.5 upgrade and Desktop update check (November 3)](HALO-WEB-RC5-UPGRADE-2026-11-03.md): preserved SDK/settings/goals, exact-source patch compatibility, installed Web readiness, and pending Desktop update evidence.

- [Web desktop shortcut repair (November 3)](HALO-WEB-LAUNCHER-REPAIR-2026-11-03.md): authenticated readiness, ownership-scoped shutdown, failure logging, preserved shortcuts and limited live recovery evidence.

- [Complete Windows installer (November 2)](DSH-COMPLETE-WINDOWS-2026-11-02.md): isolated Web/Desktop profiles, private Ollama and model choices, companion provisioning, ownership-safe launchers, native authenticated backend checks and fresh-PC acceptance limits. Distributed in [v0.3.13](../RELEASE-NOTES-v0.3.13.md) using the original verified ZIP. Halo runtime and settings unchanged.

- [Three-role recovery repair (October 29)](HALO-THREE-ROLE-REPAIR-2026-10-29.md): goal activation/readback, no-progress wait, open-finding checkpoints, independent review readiness, content-based source detection and committed Git identity. Canonical source deployed at idle; live module loading remains pending.

- [Verdict Desktop takeover and live Web triad deployment (October 28)](HALO-VERDICT-DESKTOP-TAKEOVER-2026-10-28.md): full preserved contract/evidence, independent baseline hashes, first-fix control loop, single Desktop ownership and idle Web load. Verdict remains in progress.

- [Three-role review/context tuning (October 28)](HALO-THREE-ROLE-TUNING-2026-10-28.md): compact status with full evidence access, ordered fix review, fresh-cut accounting, duplicate-wake repair, Windows state-save retry, separately approved independent Auditor hashes, and visible Desktop acceptance.

- [Substantial Desktop three-role trial (October 28)](HALO-THREE-ROLE-LEDGER-TRIAL-2026-10-28.md): real inventory-ledger defects caught before edits, Coordinator recovery, full eight-requirement acceptance, source/receipt reconciliation and overhead limits.

- [Bounded Coder / Coordinator / Auditor-Nudger (October 28)](HALO-THREE-ROLE-2026-10-28.md): native DSH plugin and presets, real Desktop correction/cancellation/cold-resume acceptance, isolated Web registration, preserved defaults and staged idle Web deployment.

- [Universal Web/Desktop goals (October 28)](HALO-UNIVERSAL-GOALS-2026-10-28.md): shared registration, native active/armed readback, automatic auditor rounds, operating procedure, preservation and limits; VS Code acceptance-window ownership.

- [Web interruption and independent Windows host repair (October 27)](HALO-WEB-INCIDENT-2026-10-27.md): preserved Verdict work/session, Codex-update evidence and uncertainty, limited on-demand task, retained logs, offline warning and one controlled recovery.

- [DeepSeek 70% compaction across all presets (October 27)](HALO-DEEPSEEK-COMPACTION-2026-10-27.md): exact-route overrides in Web/Desktop source and installed presets; Low/1M/64K and other models preserved; saved-file readback only, no tests.

- [Halo v0.3.10 source release](../RELEASE-NOTES-v0.3.10.md): Desktop saved-catalog startup fallback, retained model-safety check, diagnostic logging and three-shortcut maintenance rule; earlier evidence reused, no further tests.

- [Desktop startup and three-shortcut maintenance (October 27)](HALO-DESKTOP-STARTUP-2026-10-27.md): saved-catalog fallback, retained safety check, diagnostic logging and normal-shortcut window verification; no inference.

- [CLI-Anything non-CAD shortlist (October 25)](HALO-CLI-ANYTHING-SHORTLIST-2026-10-25.md): 103 catalog entries reviewed, practical newsroom/document/media choices and platform/backend limits; no additional installation.

- [TextFlowKit, Siftwing and PatentForge connections (October 25)](HALO-APP-CONNECTIONS-2026-10-25.md): reused installations, isolated PatentForge dependency repair, native Web/Desktop evidence, unchanged profiles and explicit internal-model limits.

- [Halo v0.3.8 source release](../RELEASE-NOTES-v0.3.8.md): LibreOffice CLI skill, retained-session runner, locked dependencies, documentation and public ODT/PDF/project/acceptance receipt. Existing evidence reused; no additional tests or model calls.

- [LibreOffice CLI in Web and Desktop (October 25)](HALO-LIBREOFFICE-CLI-2026-10-25.md): isolated install, watched skill wiring, one shared real ODT/PDF workflow, unchanged profiles/existing skills and published sample/receipt; no model calls or benchmarks.

- [Halo v0.3.7 source release](../RELEASE-NOTES-v0.3.7.md): DSH Web/Desktop 0.2.1-rc.3 upgrade, original XERJ corpus recovery and readiness repair, preserved routing/plugin/skill setup, dated evidence and exclusions. Existing evidence reused; no new tests or model calls.

- [XERJ original-index recovery (October 25)](HALO-XERJ-INDEX-RECOVERY-2026-10-25.md): Windows packaged/ordinary AppData split proven; original 14 records preserved, physical store pinned, one real MCP retrieval and native startup readiness verified.

- [Web and Desktop rc.3 upgrade (October 25)](HALO-DSH-UPGRADE-2026-10-25.md): official installer provenance, preserved settings/skills/community pins, actual Low/64K model_route and Wigolo/Redlib checks in both hosts; missing XERJ corpus explicitly disclosed.

Start with the [recovered history and source inventory](history/README.md). It covers the current repo, Halo Stack Research and Halo Old Archive, preserves failures and superseded claims, and links current reports separately from historical records.

The [October 15 work record](HALO-GUFO-WORK-RECORD-2026-10-15.md) covers Gufo and the speed-reporting correction.

- [Hipfire assessment for a future Linux Halo (October 15)](HALO-HIPFIRE-ASSESSMENT-2026-10-15.md): release/source research only; no installation or inference.

- [mikealanni Gufo Halo/NPU fork assessment (October 15)](HALO-GUFO-NPU-FORK-ASSESSMENT-2026-10-15.md): Linux Flash-Next specialization, source verification, performance and reliability caveats; research only.

- [StrixHalo and DeepSeekHarness community developments (October 15)](HALO-REDDIT-DEVELOPMENTS-2026-10-15.md): 246 unique candidates, 37 selected thread pages, coverage metadata and primary-source qualifications; research only.

- [Installed Gufo cache review (October 15)](HALO-GUFO-CACHE-REVIEW-2026-10-15.md): successful reuse in existing Q6/Q4 logs; no confirmed cache defect, no runtime changes or new inference.

- [Activity View, Session Tabs and MCP Settings installation (October 15)](HALO-DSH-UI-PLUGINS-2026-10-15.md): pinned compatible plugins, actual Web/Desktop UI checks and configuration preservation; no inference or benchmarks.

- [XERJ neural installation and two real DSH retrievals (October 17)](HALO-XERJ-INSTALLATION-2026-10-17.md): verified Windows release, shared local service, Web/Desktop MCP execution, exact prompts and preservation evidence; no benchmarks.

- [XERJ embedding-model review (October 17)](HALO-XERJ-EMBEDDING-REVIEW-2026-10-17.md): pinned-source compatibility, MiniLM origin, quality-first Qwen3-8B candidate and alternatives; research only, no runtime changes or benchmarks.

- [Halogen native-Linux inference assessment (October 17)](HALO-HALOGEN-ASSESSMENT-2026-10-17.md): Flash-Next versus 27B, Windows/WSL limits, disk cache, concurrency, memory and published speed qualifications; research only.

- [Linux Halo engine choice for journalism (October 19)](HALO-LINUX-ENGINE-CHOICE-2026-10-19.md): provisional Halogen recommendation, current Gufo cache/performance evidence and accuracy limitations; research only.

- [DeepSeek 1017 default and Ollama cloud picker cleanup (October 19)](HALO-DEEPSEEK-1017-DEFAULT-2026-10-19.md): Web live verification, Desktop saved configuration, preservation checks, worker failures and usage accounting.

- [Desktop existing-session model repair (October 19)](HALO-DESKTOP-SESSION-MODEL-REPAIR-2026-10-19.md): all four stale Ollama selections migrated through the real picker; existing-session response and new-session default verified, no subagents or benchmarks.

- [Web existing-session model repair (October 19)](HALO-WEB-SESSION-MODEL-REPAIR-2026-10-19.md): five retired selections migrated with effort Off; reporting history repaired and opened; archived missing-workspace limitation preserved; no subagents or inference.

- [Mission Control cloud and model display repair (October 19)](HALO-MISSION-CONTROL-CLOUD-MODELS-2026-10-19.md): exact Ollama remote metadata, saved next selection versus last-used model, current successful validation; installed UI verified, no model jobs.

- [Stock DSH v0.3.1 release](../RELEASE-NOTES-stock-dsh-v0.3.1.md): October 19 cloud/session repairs and Mission Control source release; unrelated local changes excluded.

- [Local-change review and publication (October 19)](HALO-LOCAL-CHANGE-PUBLICATION-2026-10-19.md): README corrected, optional workflow and invocation IDs published; historical reports labeled; unreliable accounting prototype and private files retained locally.

- Newly published historical records: [September build reference](HALO-SYSTEM-BUILD-REFERENCE.md) and [October 1 consolidated archive review](HALO-ARCHIVE-CONSOLIDATED-REPORT-2026-10-01.md). Neither is a current-default specification.

- [Web and Desktop rc.2 upgrade / Halo v0.3.2](HALO-DSH-UPGRADE-2026-10-19.md): signed installation, locked packages, catalogs preserved, real Wigolo/Redlib/XERJ retrievals and refreshed Mission Control; no subagents or benchmarks.

- [Reddit listing fetch repair (October 19)](HALO-REDDIT-LISTING-REPAIR-2026-10-19.md): shared Web/Desktop routing to local Redlib, parsed titles/permalinks, preserved sorting/pagination and honest unexamined-comment coverage; one real listing retrieval, no model jobs or benchmarks.

- [Web active-preset listing wiring correction (October 19)](HALO-WEB-LISTING-WIRING-2026-10-19.md): fixes stale deployed adapter import missed by v0.3.3; one actual Web listing fetch verified25 posts through Redlib in2.173s; no extra tests.

- [DeepSeek 1017 Low effort everywhere (October 19)](HALO-DEEPSEEK-1017-LOW-2026-10-19.md): Web/Desktop defaults, 14 saved session selections, provider fallback and dedicated worker profiles; other models preserved, no inference jobs.

- [DeepSeek 1017 output raised to 32K (October 20)](HALO-DEEPSEEK-32K-2026-10-20.md): Web/Desktop model limits and recovery profiles set to 32,768; Low effort and all other configuration preserved.

- [DeepSeek 1017 64K output (October 20)](HALO-DEEPSEEK-64K-2026-10-20.md): exact Ollama request acceptance, Web/Desktop limit raised to 65,536, Low preserved; no benchmarks. Supersedes the earlier 32K ceiling.

- [DeepSeek coding stress and native compaction (October 20)](HALO-DEEPSEEK-CODING-STRESS-2026-10-20.md):24 independent hidden tests passed in2m27s; manual checkpoint and retention verified;64K cutoff and automatic pressure threshold remain unverified; exact prompts and usage retained.

- [DeepSeek compaction summary Low fix (October 20)](HALO-COMPACTION-LOW-FIX-2026-10-20.md): exact Ollama1017 checkpoint route corrected; other request fields preserved; idle Web server reloaded; no inference jobs.

- [Isolated automatic compaction verification (October20)](HALO-AUTOMATIC-COMPACTION-2026-10-20.md): automatic trigger and two checkpoints observed; retained40K reasoning tail defeated artificial9437-token threshold and a retry was rejected. Normal profiles unchanged; temporary override removed. Mixed result, not a clean pressure-recovery pass.

- [Oversized retained-response compaction repair (October 20)](HALO-RETAINED-RESPONSE-FIX-2026-10-20.md): exact failing history recovered with one automatic checkpoint in 6.315s; next input 1,326 below temporary 9,437 threshold; eight affected checks passed, normal profiles unchanged.

- [Desktop automatic compaction repair (October 20)](HALO-DESKTOP-AUTOMATIC-COMPACTION-2026-10-20.md): all three presets use the shared retained-response compactor; one isolated headless replay plus actual Desktop host load, normal settings preserved.

- [Installed Desktop-host automatic compaction (October 20)](HALO-DESKTOP-NATIVE-COMPACTION-2026-10-20.md): one actual Desktop-host session recovered below a temporary threshold; normal profiles unchanged. Two unrelated consumers excluded only in test copy after dependency failures; semantic-fidelity and cleanup limits recorded.

- [Desktop dependency finding corrected (October 20)](HALO-DESKTOP-DEPENDENCY-CORRECTION-2026-10-20.md): earlier missing-peer finding was an isolation artifact. Physical-copy Desktop run passed with LSP/session-query enabled and no installed settings/dependency changes; staged peer install discarded.

- [Desktop real LSP and session-query execution (October 20)](HALO-DESKTOP-REAL-TOOLS-2026-10-20.md): actual definition resolution and persisted history hit; workspace fixture mismatch documented, normal settings preserved, no compaction tests.

- [Desktop Windows workspace path comparison repair (October 20)](HALO-DESKTOP-WORKSPACE-PATH-FIX-2026-10-20.md): consistent SQL/core/tool authorization for slash-equivalent Windows workspaces, existing-history regression and settings preservation; no model or compaction jobs.

- [Web workspace path comparison repair (October20)](HALO-WEB-WORKSPACE-PATH-FIX-2026-10-20.md): fixes remaining core/SQLite exact-path filters, corrects shared Desktop/Web tool-package claim, existing Web FTS regression, idle server reload, settings unchanged; no model jobs.

- [Halo v0.3.5 source release](../RELEASE-NOTES-v0.3.5.md): Web/Desktop workspace fixes, committed Low/64K and compaction work, corrected dependency findings and startup confirmation. Reuses existing verification; no new tests. Backup files excluded from source archives.

- [Flint Q4 Windows Vulkan trial and runtime release check (October 22)](HALO-FLINT-WINDOWS-2026-10-22.md): verified downloads, actual AMD response and one DSH file-tool task; settings preserved. Classic LM Studio upgraded to 0.4.26+4 after Windows approval; post-update models and settings preservation confirmed. No further tests, benchmarks or subagents.

- [Flint normal Web/Desktop picker integration (October 22)](HALO-FLINT-PICKERS-2026-10-22.md): additive LM Studio route, persistent Flint load settings, one short response per normal profile, defaults restored/preserved; Desktop host interface verified in-browser because Windows automation timed out. No benchmarks or subagents.

- [Flint context/output correction (October 23)](HALO-FLINT-LIMITS-2026-10-23.md): 256K context / 32K output in both saved app catalogs and LM Studio load settings, persistent refresh behavior, all other configuration preserved; configuration checks only, no inference or benchmarks.

- [Flint real coding task (October23)](HALO-FLINT-CODING-2026-10-23.md):30/30 hidden repair checks, four faulty model-written tests, architecture deduplication flaw and incomplete autonomous workflow;14m35.969s task, recorded token accounting and reproducible artifacts. No subagents or comparative benchmarks.

- [Flint removal and auxiliary title-call disable (October 23)](HALO-FLINT-REMOVAL-TITLE-CALLS-2026-10-23.md): restored DeepSeek 1017 Low defaults, retained 64K output, removed Flint from both pickers, migrated four affected next-turn selections and kept deterministic names; configuration/readback only, no tests or inference.

- [Web model-routing skill installation (October 24)](HALO-WEB-ROUTING-SKILL-2026-10-24.md): exact committed skill installed; live Web discovery and 22 offline call/batch assertions passed; Low/64K default, profiles preserved, no model calls or benchmarks.

- [Native routing plugin for Web/Desktop (October 24)](HALO-ROUTING-PLUGIN-2026-10-24.md): existing CLI and native tool/pwsh services, small companion skill, offline Low/65536 proof, models/defaults preserved; active existing scopes not restarted.

- Routing plugin activation: Web and Desktop restarted idle; live registries confirmed model_route, Desktop current session includes it, four settings/profile hashes unchanged. See the activation section in HALO-ROUTING-PLUGIN-2026-10-24.md.

- [Two short live model_route coding checks (October 25)](HALO-ROUTING-PLUGIN-2026-10-24.md#two-short-live-plugin-coding-checks--october-25-2026): Web and Desktop actual native plugin calls, Low/64K defaults, six code cases each, 983 model tokens; settings unchanged.

- [October 24–25 publication reconciliation](HALO-PUBLICATION-2026-10-25.md): plugin/CLI/companion skill and installed-source parity; historical effort-study runner plus 2,052 nonprivate receipts archived, prior attempts separated, known reporting flaws qualified. No new tests or model calls.

- [Halo v0.3.6 source release](../RELEASE-NOTES-v0.3.6.md): native routing plugin, CLI, companion skill, activation/coding evidence and qualified historical effort-study archive; private files/backups excluded. Existing evidence reused; no new tests or model calls.

- [OpenRefine and draw.io connections (October 25)](HALO-OPENREFINE-DRAWIO-2026-10-25.md): isolated Windows apps/CLI skills active in Web/Desktop; shared real cleaning and diagram-export workflows, preserved settings, provenance caveat and scoped recovery.

- [Halo v0.3.9 source release](../RELEASE-NOTES-v0.3.9.md): OpenRefine, draw.io, TextFlowKit, Siftwing and PatentForge connections/skills/documentation and public acceptance artifacts; earlier evidence reused, no new tests, private files/backups excluded from source archives.

- [Three-role live status-wait verification (October 29)](HALO-THREE-ROLE-REPAIR-2026-10-29.md#bounded-live-status-wait-verification): one bounded Web run held at 2/6 for 36.327 seconds, then owner-paused with all three sessions idle; existing goals/settings and private receipt preserved. Documentation only; no repeated tests.

- [Halo v0.3.11 source release](../RELEASE-NOTES-v0.3.11.md): shared three-role goal recovery, status-wait and checkpoint/review fixes; both hosts loaded, one bounded live Web result retained. Existing evidence reused; no new tests or settings/goal changes for publication.

- [Portable cloud-only DSH installer (October29)](HALO-PORTABLE-CLOUD-INSTALLER-2026-10-29.md): new destination-only npm-locked Web install, DeepSeek Low/1M/64K/70%, unchanged triad fixes, native Windows boot and relocation acceptance; existing Halo profiles/settings/state unchanged, no model calls.

- [Halo v0.3.12 portable-installer release](../RELEASE-NOTES-v0.3.12.md): existing installer0.1.0 ZIP, complete installation instructions and checksums; completed native evidence reused, no new tests or runtime/settings changes.

- [Full Web Mission Control embedded in Desktop (November 13)](HALO-DSH-IMPLEMENTATION-2026-11-13-DESKTOP-MISSION-CONTROL.md): seven tabs, current Desktop host authentication, headless-only acceptance, additive deployment and rollback.

- [Final rc.1 upgrades, isolated installation and Desktop Mission Control](HALO-UPGRADE-AND-INSTALL-FINAL-2026-11-13.md): delivered versions, selected terminal receipts, original-index preservation, rollback and explicit evidence limits.

- [Complete Windows installer0.1.2](DSH-COMPLETE-WINDOWS-0.1.2-2026-11-13.md): rc.1 Web/Desktop, embedded full Mission Control, isolated ports, locked payload/headless acceptance and no-model evidence.

- [DSH Halo landing website (November 13)](HALO-LANDING-PAGE-2026-11-13.md): code-grounded static site, actual embedded Desktop capture, current installer links, responsive/headless checks, concise README with historical reference, and an explicit Pages deployment path. No runtime/model changes.

- [Landing site published on GitHub Pages](HALO-LANDING-PAGE-2026-11-13.md#november-13-authorized-publication): HTTPS live site, accepted asset hashes and actual headless desktop/tablet/mobile verification.

- [Installer0.1.2 published as Latest release v0.3.14](DSH-COMPLETE-WINDOWS-RELEASE-2026-11-13.md): unchanged accepted ZIP, four public assets, checksum/45-entry validation, older release/tag preservation and no runtime/model changes.

- [Landing page release/download links](HALO-LANDING-RELEASE-LINKS-2026-11-13.md): visible v0.3.14 link, installer0.1.2 release ZIP/checksum, affected build/subpath/headless checks and Pages publication procedure.

- [Installer0.1.2 instructions on the landing page](HALO-LANDING-INSTALLER-INSTRUCTIONS-2026-11-13.md): copyable checksum command, expected hash, installation/preservation steps, release guide, responsive copy/no-JavaScript acceptance and Pages publication procedure.

- 2026-11-22 — [Neutral workspace selection in DSH Web](../stack/neutral-workspace/README.md) and removal of the retired Verdict command registration from Desktop profile templates.

- 2026-11-22 — [Complete Windows installer 0.1.5](../stack/complete-windows/README.md) packages neutral workspace selection for Web. Desktop uses the stock workspace client.
