# Desktop goal stop for DSH 0.2.2-rc.5

The Complete installer source includes `index.mjs` in its bundle and registers it in the generated Desktop profile. The Halo Desktop profile template also registers the module. It uses the rc.5 session controller and background job registry.

A human Pause stops running background jobs owned by that session. Stop Agent keeps the native access checks, pauses an active goal, and stops that session's jobs. The registry keeps the job result and suppresses the automatic completion turn for jobs stopped this way. Jobs from other sessions and unowned jobs are left alone. The native Stop control in a delegated child pane uses its own endpoint.

Run the model-free regression tests with `node --test stack/desktop-goal-stop/desktop-goal-stop.test.mjs`. To roll back a Desktop installation, close it and remove the plug-in's single insert from the profile, or restore the saved profile if there have been no intervening profile edits.
