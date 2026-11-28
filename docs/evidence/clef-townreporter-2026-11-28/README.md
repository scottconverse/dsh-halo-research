# TownReporter document triage pilot

November 28, 2026. Clef Flash returned the expected civic-document type and meeting-date presence on all ten fixtures. Qwen3.5-9B did the same. The fixtures were six text excerpts and four rendered images, drawn from paraphrased public civic records and synthetic cases. This pilot scores two labels only. It does not establish extraction accuracy for verbatim quotes, long PDFs, damaged scans, or unfamiliar jurisdictions.

| Model and configuration | First request | Warm median | Warm image median | Type correct | Date presence correct |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.5-9B, Ollama 0.40.16 chat, AMD Strix Halo | 9.40 s | 1.26 s | 1.76 s | 10/10 | 10/10 |
| Clef Flash 9B Q8_0, Ollama 0.40.13 SystemOne, RTX 5060 Ti | 16.36 s | 0.14 s | 0.37 s | 10/10 | 10/10 |

Timing includes the local request and response. Warm figures come from a held-model benchmark, so they do not predict individual tool calls that unload after each request. The two rows changed the hardware, model, server version and API. They show observed behavior of these two configurations.

The stock Clef Flash tag's 16K context failed during CUDA warmup on the 5060 Ti. The tested `clef-flash:pilot-4k` alias used the same weight and vision projector blobs with a 4,096-token context. Its official source tag was [`clef-flash:9b-q8_0`](https://ollama.com/library/clef-flash:9b-q8_0). The alias and provenance are explained in the [component guide](../../../stack/clef-townreporter/README.md).

## Native DSH pilot

The same Clef server answered a live, native MCP text call from an isolated DSH Web profile in **4.07 seconds** and an image call from the official Desktop host in **4.43 seconds**. Both produced the expected type and date-presence labels. A control session on each host lacked the tool. These calls incurred zero chat-provider requests. There was no resident model after either tool call. The staged services were stopped after the pilot.

The [sanitized receipt](pilot-summary.json) records expected labels, output labels, per-case elapsed time, fixture hashes, public sources, model digests, and SHA-256 hashes of the original local receipts. It excludes machine/session paths and live profile data. The 27B run is deferred.

[Set up the opt-in tool](../../../stack/complete-windows/README.md#townreporter-document-triage) · [Installer acceptance record](https://github.com/scottconverse/dsh-halo-research/releases/download/v0.3.21/VERIFICATION.json)
