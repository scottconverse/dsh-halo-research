# Desktop UI plugin dependency snapshot

Pinned package/lock/workspace files for the October 15 UI additions. The live target is the evaluation home profiles/desktop, not .dsh-stock. Merge dependencies into the current profile; do not overwrite unrelated settings. See ../../../docs/HALO-DSH-UI-PLUGINS-2026-10-15.md for installation, preservation evidence and limitations.

## Session renaming

This profile pins Activity View and Session Tabs to the revisions in `package.json`. The profile's `pnpm-workspace.yaml` and lockfile apply the rename patches to those revisions. Keep both files and `patches/` together when preparing a Desktop profile. In a recovery profile with additional dependencies, merge these patch entries into the existing workspace and regenerate that profile's lockfile. Keep the installed profile's other dependencies and its Cordis configuration.

Session Tabs uses the native session service to persist a rename. Right-click the tab and choose **Rename session**, or double-click the title for an inline edit. Activity View opens the native session menu on right-click and the native rename dialog on double-click. Both use the existing session title and leave session contents in place.

The stock workspace sidebar already supports both gestures. The optional Activity View and Session Tabs plugins are configured by this profile. The Complete Windows installer's stock Desktop profile does not include those plugins.

The patches were verified with frozen pnpm installs using pnpm 10.34.9 and the Desktop-bundled pnpm 11.28.5. The packaged Session Tabs verifier passed. A headless Desktop host using the patched packages in a separate fixture profile verified the workspace-sidebar gestures, saved titles from both Session Tabs gestures, and the Activity View menu and saved title. The isolated host exited successfully without loading a model.
