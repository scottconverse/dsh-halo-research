# Local model cleanup (December 6, 2026)

On the evening of December 6, 2026, the owner approved deleting unused local model
files and the DSH profile entries that pointed at them. The groups were approved
and done in order. All deletes are permanent; the model files can be downloaded again
if needed.

## Ollama models removed

16 local models, about 90 GB, in two approved groups:

- **Group A:** `qwen3.8:27b-q6_K` and its vision copy. Both names pointed at one
  shared file, about 23 GB.
- **Group B:** Gemma 4 26B, 12B and E4B; Qwen 3.5 9B, 4B and 2B; Ministral 8B and
  3B; Granite 8B and 3B; LFM 2.5 8B; LFM 3; Nemotron Nano 4B; Phi-4 mini.

Ollama now keeps Qwen4 35B-A3B (one file, two names) and Inkling 2 Mini, plus the
cloud model links (no files on disk).

## Other leftover files removed

- The old Qwen Next archive (Flash-Next IQ3_S) on `D:`, about 89 GB.
- The November DSH benchmark model copies on `C:` and `D:`, about 15 GB. The test
  results in those folders were kept.
- An unused `gpt-oss-20b` copy in the Windows Default user profile, 12.8 GB.
- A November 28 test copy of an Ollama model on `D:`, about 18.8 GB.

## LM Studio cleanup

Deleted the Qwen 3.8 27B Q6 model (`lmstudio-community/Qwen3.8-27B-GGUF`: a
20.9 GB model file and a 0.9 GB vision file) and its four virtual names:
`halo/qwen3.8-27b-q6`, `halo/qwen3.8-27b-q6-fast`, `qwen/qwen3.8-27b` and
`study/qwen3.8-27b-q6`.

Before the delete:

- Every live Web and Desktop profile entry that pointed at those four names was
  removed.
- The Web and Desktop `ollama-local` entries for the Ollama models deleted above
  were removed too, so no list offers a model that is gone.
- Backups of both live profiles and both sampling plugins were taken, with
  checksums and a restore note.
- Helper-agent (`tool-subagent`) choices that named the Q6 were switched to Qwen4
  so they do not point at a missing model: one in the Web profile
  (`ollama-local / qwen4-35b-a3b-dsh`) and two in the Desktop profile
  (`ollama-local / qwen4-35b-a3b-dsh:latest`).
- Desktop's startup check passed after the edits.

Kept in LM Studio: the approved Qwen 3.8 27B Q4_K_M, Qwen 3.6 35B (Q6 and Q4),
Qwen 3 Coder 30B, OrcaSAQ 2 27B, Qwen 3.5 9B, and the nomic embedding model. Kept
files that other local projects use were not touched.

## Disk space after

- `C:` 297.8 GB free (was 191 GB before the cleanup; this figure also includes two non-model
  leftovers deleted the same evening, an old VM disk image and a spare browser
  on-device model copy, about 12 GB together).
- `D:` 3,911 GB free.

## What was not changed

- The installer is not changed by this record.
- The live default model (`agent-default-model`) is not changed: Web and Desktop still use the current
  defaults, with Qwen4 as the local default.
- The cloud model links in Ollama are metadata only; no files were removed for
  them.

## Limits

- The Qwen 3.8 27B Q6 entries in older dated records are kept as history. They
  describe a model that is no longer installed.
- The model pickers in Web and Desktop were not checked on screen after the
  cleanup.
- Deleted model files can only be restored by downloading them again; the
  profile backups restore the entries, not the model files.
- One old settings snapshot inside the Q6 virtual-name folder
  (`model.yaml.pre-strix-tune-20260926.bak`) was deleted with that folder. It was
  not backed up first.
- The space figures are the free-space readings taken after the deletes. They
  were not re-measured later.
