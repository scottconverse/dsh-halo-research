# Old Strix Halo report versions moved

Date: December 2, 2026

The 17 old versioned Strix Halo report files moved from the repo root to `docs/history/report-versions/`:

- DSH-Strix-Halo-Report-v2.1.docx, DSH-Strix-Halo-Report-v2.1.md
- DSH-Strix-Halo-Report-v2.2.docx, DSH-Strix-Halo-Report-v2.2.md
- DSH-Strix-Halo-Report-v2.3.docx, DSH-Strix-Halo-Report-v2.3.md
- DSH-Strix-Halo-Report-v2.4.docx, DSH-Strix-Halo-Report-v2.4.md
- DSH-Strix-Halo-Report-v2.5.docx, DSH-Strix-Halo-Report-v2.5.md
- DSH-Strix-Halo-Report-v2.6.docx, DSH-Strix-Halo-Report-v2.6.md
- DSH-Strix-Halo-Report-v2.7.docx, DSH-Strix-Halo-Report-v2.7.md
- DSH-Strix-Halo-Report-v2.8.docx
- DSH-Strix-Halo-Report-v2.9.docx
- DSH-Strix-Halo-Report-v3.0.docx

Why: the repo root showed 10 old versions beside the current report. The current report stays in the root.

What stayed: `DSH-Strix-Halo-Report.md`, `DSH-Strix-Halo-Report.docx` and `DSH-Strix-Halo-Report.gdoc.html` remain in the repo root.

The file content is unchanged; the files were moved with `git mv`, so history is kept.

Four `repository_path` values in `docs/history/source-manifest.json` (v2.4, v2.5, v2.6, v2.7) now point to the new location.

Old absolute paths in older records were left as they are, as history.
