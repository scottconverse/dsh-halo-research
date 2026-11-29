# Mission Control validation and Desktop session controls

This source update carries forward four repairs from the Halo rc.5 work. It does not update the running Halo installation or replace a published installer.

- Web and embedded Desktop Mission Control validate the selected or active session using its effective route and preset. The result names the session, provider, model and preset that were checked. It becomes stale when the checked session changes route or the profile changes. Run validation again after editing a separately stored preset. If several sessions are running or a saved session is idle, select the session explicitly. The headless acceptance script supports the same selection through `-ValidationSessionId`.
- The Desktop goal-stop companion cancels jobs owned by the affected session when work is stopped or its goal is paused. A follow-up turn from a canceled job is suppressed. Other sessions' jobs remain eligible to finish and report back.
- The pinned Desktop Activity View and Session Tabs plugins expose session rename through right-click and double-click. The existing keyboard and explicit rename actions remain available. These optional plugins are maintained in the [Desktop UI profile](../stack/desktop-tuning/ui-plugins-profile/README.md).
- The Strata profiles use a 600,000 ms stream idle timeout. Model-specific compaction settings keep the tested Qwen Strata presets at or below a 4:1 summary ratio. The default model and full-memory versus capped routing selections stay as configured.
- Claude native executable discovery includes Scoop and npm locations and Windows PATH entries. The existing Web and Desktop Claude model lists are aligned. See the [Claude repair record](HALO-DSH-IMPLEMENTATION-2026-11-14-CLAUDE.md).

## Verification

Headless checks covered both dashboards, the preserved authentication boundary, explicit session selection, Strata timeout and compaction settings, profile and installer generation, Desktop job cancellation and ownership, and native CLI discovery with mock executables. Both authenticated dashboard fixtures reported a 600,000 ms Strata timeout and a 3.88:1 compaction ratio, with zero model requests. The pinned UI patches were installed into an isolated fixture profile and exercised in the rc.5 Desktop host with headless Chromium. No models ran. The working installation and sessions were outside the test environment.

## Recovery

Use the source revision before this change to revert these four source changes together. The existing released Windows installer can still be retrieved from its release. The source changes do not migrate session data.
