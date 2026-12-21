# Release checks

## Automated

Install Node.js and Playwright with its Chromium binary in a development environment. From the project root run `node tests/check.cjs`. The test uses an offline browser context, checks header alignment in both languages, all 13 habitats, time offsets, scaling, controls, photography and persistence after reload.

After building on x64 Windows, use PowerShell to check the native embedded preview.

```powershell
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /platform:x64 /win32manifest:native\app.manifest /out:.build\PreviewTest.exe tests\Preview.cs
& .\.build\PreviewTest.exe .build\release\BarracudaBitsAquarium.scr
```

The test creates a temporary host window, embeds the production SCR preview, resizes the host and checks for clean exit after closing it. It uses a separate WebView2 data folder in the build directory.

## Before publishing

- Check both downloads against SHA256SUMS.txt.
- In disposable Windows 10 and Windows 11 environments, test installation with and without a preinstalled runtime, cancellation, update and removal. Verify that sign-in and idle timeout preferences stay unchanged.
- Choose the screen saver in Windows. Check embedded preview, configuration, automatic start after idle, keyboard and mouse exit and sign-in on resume.
- Check mixed DPI and portrait displays, single and multiple monitors, sleep and resume. Check the Windows session locks according to system policy.
- Confirm that photos, notes and backup import survive application updates. Check audio on a single output.
- Compare CPU, GPU and memory use across the selectable frame rates during an extended tour.
- Verify the source archive contains no user profile, gallery or local build folders.
