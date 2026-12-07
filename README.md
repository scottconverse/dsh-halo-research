# DSH Halo for Windows

A community configuration for DeepSeek Harness with Web, the official Desktop app, embedded Mission Control and connected research tools. The complete online installer **0.1.8** incorporates the paired Strata presets, opt-in Browse, and optional TownReporter document triage using local Clef Flash. It pins Web/Desktop **0.2.2-rc.5** and creates a separate installation. This is not an official DeepSeek distribution.

[Website](https://scottconverse.github.io/dsh-halo-research/) · [Documentation](docs/INSTALL-AND-RECOVER.md) · [Quick start](stack/complete-windows/README.md) · [Issues and contributions](https://github.com/scottconverse/dsh-halo-research/issues)

## What it does

- Runs separate Web/Desktop profiles with a seven-tab Mission Control dashboard, embedded inside Desktop.
- Configures private Ollama and Wigolo, Reddit/Redlib and XERJ integration paths. Accounts, models and indexed documents require separate setup.
- Provides pinned downloads, locked dependencies, installation receipts and ownership-scoped start/stop scripts.

## Quick start

Download [DSH Complete Windows 0.1.8](https://github.com/scottconverse/dsh-halo-research/releases/download/v0.3.23/DSH-Complete-Windows-0.1.8.zip), verify its [SHA-256 checksum](https://github.com/scottconverse/dsh-halo-research/releases/download/v0.3.23/DSH-Complete-Windows-0.1.8.zip.sha256), extract it and run:

```powershell
.\Install-DSH.cmd
```

Use a **new destination** and keep your working installation. Setup needs internet access and winget (Windows App Installer), downloads applications and can request elevation or a restart for missing prerequisites. It does not pull or invoke models. Normal XERJ startup can load its embedding model. Read the [installation guide](stack/complete-windows/README.md) before starting.

## Website

The responsive landing site lives in [site/](site/README.md). It needs Node 22+ and no package installation:

```powershell
npm run dev --prefix site
npm run build --prefix site
npm test --prefix site
```

Preview at `http://127.0.0.1:4178/dsh-halo-research/`. The [site guide](site/README.md) covers built preview and GitHub Pages deployment. The [live website](https://scottconverse.github.io/dsh-halo-research/) is published on GitHub Pages.

## Documentation

- [TownReporter Clef Flash pilot results](docs/evidence/clef-townreporter-2026-11-28/README.md)
- [Enable TownReporter document triage](stack/complete-windows/README.md#townreporter-document-triage)
- [Mission Control validation, Desktop goal-stop, and rename changes](docs/HALO-DSH-SESSION-CONTROLS-2026-11-28.md)
- [Installer 0.1.8 verification receipt](https://github.com/scottconverse/dsh-halo-research/releases/download/v0.3.23/VERIFICATION.json)
- [Installer 0.1.4 verification and limits](docs/DSH-COMPLETE-WINDOWS-0.1.4-2026-11-19.md)
- [Current Halo configuration](docs/HALO-CURRENT-CONFIGURATION.md)
- [Installation and recovery](docs/INSTALL-AND-RECOVER.md)
- [Desktop Mission Control source and operation](stack/desktop-mission-control/README.md)
- [Implementation history](docs/HISTORY.md)
- [Previous detailed README, preserved as a dated reference](docs/HALO-README-BEFORE-LANDING-2026-11-13.md)

## Project status

Actively developed community configuration using upstream release-candidate software. Installer 0.1.8 includes session-aware Mission Control validation, Desktop goal-stop and session rename fixes, the "Not checked" validation result when no DSH session can be checked, and the existing opt-in Clef Flash document triage on Web and Desktop 0.2.2-rc.5. The installer verification receipt and the real Clef Flash pilot record document their respective checks. Installer 0.1.4 also passed on a separate Windows 11 PC with an RTX 5060 Ti. The installer verification receipt does not cover provider sign-in or a pristine Windows image. The installer needs winget (Windows App Installer): a separate December 3, 2026 test on a clean Windows Sandbox image without winget stopped at the PowerShell 7 step and, after a manual PowerShell 7 install, at the Redlib/Python step. The pilot covers Flash 9B, with the 27B run deferred. [Release v0.3.23](https://github.com/scottconverse/dsh-halo-research/releases/tag/v0.3.23) · [5060 Ti verification and short install path](docs/evidence/complete-windows-0.1.4-5060ti-2026-11-20/README.md).

## Contributing

[Open a reproducible issue](https://github.com/scottconverse/dsh-halo-research/issues), inspect the relevant source and dated evidence, and submit a focused pull request. Preserve profiles, credentials, sessions and recovery records; follow [AGENTS.md](AGENTS.md). Do not include private logs or account data.

## License

This repository's own files are released under the MIT License (see [LICENSE](LICENSE)). DeepSeek Harness (upstream) is separately MIT-licensed by its authors. Bundled or downloaded third-party components and models keep their own licenses and terms.
