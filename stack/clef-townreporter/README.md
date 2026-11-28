# TownReporter document triage

This optional DSH Web and Desktop preset mounts a single read-only MCP tool, `classify_document`. It sends a document excerpt and, optionally, a base64 image to local Ollama's System One API. The fixed questions score the document type and whether its subject meeting has an explicit date. Use the returned scores as evidence for review. Existing DSH approvals and workspace policies still apply.

The inference model is Clef Flash 9B Q8_0 at 4,096 tokens. The adapter checks the pinned weights, projector, capabilities and context before submitting a decision request. The request uses `keep_alive: 0`. The ordinary DSH chat model is selected by its own preset configuration. The tool accepts supplied content and performs no website fetching or file access on the user's behalf.

## Prepare an isolated Windows installation

The installer includes the adapter and its preset. When you choose to download the model, open PowerShell 7 in the installation directory and run:

```powershell
pwsh -NoProfile -File .\Control-DSH.ps1 -Action Ollama
& .\tools\node\node.exe .\stack\clef-townreporter\prepare-model.mjs
```

This optional step uses about 11 GB of disk space when the official weights are absent. It verifies the release-pinned manifest, prepares or verifies `clef-flash:pilot-4k` using the official model and projector, and does no inference. An existing tag with different provenance is left in place.

Start the desired DSH app and select **TownReporter document triage** for a new session. The tool appears only in this opt-in preset. If it reports a missing model, complete the preparation above with the installer-owned Ollama listener running. A different host can supply Ollama through an existing trusted SSH tunnel bound to `127.0.0.1`. Point this component's `settings.json` at that loopback port before preparing the model. There is no provider fallback. The default port for the complete Windows bundle is 11435; the source component's default is 11434.

Give the agent a short, public document excerpt or a PNG, JPEG, or WebP image with a short label. The adapter accepts up to 12,000 text characters and 2 MiB of image bytes. The 4K context also includes the question text and image tokens, so use a smaller excerpt if the backend rejects a large combined request.

[Official Ollama package](https://ollama.com/library/clef-flash:9b-q8_0) · [System One API](https://docs.ollama.com/api/systemone)
