# Windows installer 0.1.7 on a clean Windows Sandbox image

On December 3, 2026 the published installer 0.1.7 ZIP was tested on a pristine
Windows image. It did not install, because the image has no winget (Windows App
Installer). Installer 0.1.7 is unchanged and not replaced; this record documents
the result. [Release v0.3.22](https://github.com/scottconverse/dsh-halo-research/releases/tag/v0.3.22).

## What was tested

- Artifact: `DSH-Complete-Windows-0.1.7.zip`, SHA-256
  `ea4c04595519fe10ddec4978d56e1c4e4e1cf062f03487250ab7e32201539c98`. The
  published checksum matched on the host and again inside the sandbox.
- Image: Microsoft Windows Sandbox, Windows 11 Enterprise 10.0.26100 (build
  26100), 8 GB RAM, networking on. No winget, no App Installer package, no
  Microsoft Store.
- Steps: the documented `.\Install-DSH.cmd`, then its documented recovery
  (install PowerShell 7 normally, run again), then `-Resume`; service checks;
  the documented manual uninstall.

## Result per step

| Step | Result | Reason |
|---|---|---|
| Release zip SHA-256 | PASS | Published `ea4c0459...539c98` equals the downloaded zip, on the host and again inside the sandbox. |
| Install (documented `.\Install-DSH.cmd`) | FAIL | Aborts in 1 s: `'winget' is not recognized`. The bootstrap provisions PowerShell 7 with `winget`, which a pristine Windows image does not have. |
| Install (documented recovery: install PowerShell 7 normally, rerun) | FAIL | PowerShell 7.4.6 installed from the official MSI; `-Resume` then completed `files`, `reddit` and the Node 24.21.0 / Desktop / Ollama / XERJ downloads (254,194,443 bytes, 4,117 files) but stopped at `redlib-build`: `winget is unavailable; cannot install required package Python.Python.3.12 automatically.` Receipt: `status: incomplete`, `currentStep: redlib-build`. No `complete.json`. |
| Verify (installer's own step) | NOT POSSIBLE | The docs name no verify command; verification is the receipt plus service checks. Receipt says incomplete, so nothing to verify. |
| Service checks (inside sandbox) | FAIL | Launcher refuses (`complete.json` missing). Ports 3180, 3190, 3191, 11435, 9202, 18082: no listener, `Unable to connect`. No Desktop exe, no `DSH Complete` shortcuts folder (those steps were never reached). |
| Uninstall | PASS (manual procedure, partial install) | The docs give no uninstaller script, only "stop it ... remove only its installation directory and its three shortcuts". Applied: install dir removed; no DSH files, processes, ports, or shortcut folder left; only PowerShell 7 remains (docs say shared prerequisites are not removed). |
| Provider sign-in | NOT REACHED | Sign-in would start only after a complete install, with `.\Control-DSH.ps1 -Action OllamaSignIn`, `-Action CodexSignIn`, `-Action ClaudeSignIn`. |

## Exact error lines

Attempt 1, documented install:

```
Installing PowerShell 7 using the normal Windows package installer.
PowerShell setup did not finish. Install PowerShell 7 normally, then run this command again.
```

```
'winget' is not recognized as an internal or external command,
operable program or batch file.
```

Attempt 2, PowerShell 7 MSI then documented `-Resume`:

```
Exception: ...\DSH-Complete\tools\reddit\reddit-search\scripts\install_windows.ps1:48
| throw "winget is unavailable; cannot install required package
| Python.Python.3.12 automatically."
Install-DSH.ps1:36 | throw 'Setup incomplete. Retain this folder and its recei...
```

```
"status": "incomplete",
"currentStep": "redlib-build",
"error": "pwsh.exe did not complete: 1"
complete.json MISSING
```

Service checks:

```
web 3180 /: NO RESPONSE: Unable to connect to the remote server
start-web stderr: Control-DSH.ps1:7 Cannot find path '...\DSH-Complete\complete.json' because it does not exist.
```

## Scope and limits

- Two independent winget dependencies block the install: the PowerShell 7
  bootstrap in `Install-DSH.cmd`, and the pinned Reddit/Redlib prerequisite step
  (`install_windows.ps1` via `Prepare-Redlib.ps1`), which needs winget for Python
  3.12 and would also need it for Git, VS Build Tools and Rustup.
- Provider sign-in was not reached. No model was pulled or called.
- Every command in the sandbox ran as `NT AUTHORITY\SYSTEM` because
  `wsb exec -r ExistingLogin` failed, so no interactive UAC prompts occurred
  and the Electron Desktop was never shown.
- The remedy is to install winget (App Installer) first, then run the installer
  again. See the [install guide requirements](../../../stack/complete-windows/README.md#install-on-the-destination-pc).
