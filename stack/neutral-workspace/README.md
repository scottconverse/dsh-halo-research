# Neutral workspace for new DSH sessions

DSH 0.2.2-rc.5 normally uses the current or most recent project for the global New Session action. This adapter uses the Host's registered default workspace. If the Host has no eligible default, DSH shows Choose workspace. The workspace row's New Session action keeps its explicit project. Restore keeps an existing saved session and uses the neutral default or chooser only when there is no workspace to restore.

Generate the overlay with `node prepare-overlay.mjs <rc.5-ui-workspace-package> <destination>`. The generator checks the package version and both upstream code anchors before writing. In the profile, disable the canonical `ui-workspace` row and insert `ui-workspace-neutral-default` pointing to the overlay's `lib/index.js` file URL. The overlay keeps upstream client package identity, translations, and service dependencies. The application bundle and workspace registry need no changes.

Halo Web uses the overlay in its profile on the next normal start. Its registry currently has no neutral default, so use Choose workspace or the new-session button beside a specific workspace. Desktop has a registered neutral Default workspace and the overlay was verified in isolation. The live Desktop profile was rolled back after a report of a missing composer.

To roll back Web, stop Web normally and remove the two added workspace UI patch entries. Restore the recorded pre-change profile only if no subsequent settings edits need to be kept. The overlay is inert without its profile entry.

Desktop also has a stale registration for `scott-verdict-goal-limit-command`. Its local source is missing and the running plugin inventory has no active Verdict command. The installed cleanup removed the manifest and lock registration and moved its stale junction to rollback storage. The saved Verdict workspace and its separate Git worktree are independent of that package.


