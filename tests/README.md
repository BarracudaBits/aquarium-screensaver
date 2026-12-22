# Release checks

## Automated

Install Node.js and Playwright with its Chromium binary in a development environment. From the project root run `node tests/check.cjs`. The test uses an offline browser context, checks header alignment in both languages, all 13 habitats, time offsets, scaling, controls, photography and persistence after reload.

After building on x64 Windows, use PowerShell to check the native embedded preview.

```powershell
& "$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe" /nologo /target:exe /platform:x64 /win32manifest:native\app.manifest /out:.build\PreviewTest.exe tests\Preview.cs
& .\.build\PreviewTest.exe .build\release\BarracudaBitsAquarium.scr
```

The test creates a temporary host window, embeds the production SCR preview, resizes the host and checks for clean exit after closing it. It uses a separate WebView2 data folder in the build directory.

## Reproducible habitat views

Run `node tests/visual.cjs` from the project root. The test drives the aquarium in offline Chromium with a fixed December date, seeded scenes, fixed simulation steps and the SwiftShader WebGL renderer. It checks all 13 habitats in landscape, portrait and ultrawide layouts. It also checks that a cleaning visit completes, the snappers disperse after a current, a flexible tour can finish a scene, and a fixed tour rejects an encounter that would overrun its slot.

The reference sheets are in `tests/views`. Habitat views follow the order of the habitat selector. The rows of `details.png` show the wreck rigging, four anglerfish and ray poses, and a distant whale shark passing behind stonework, and the angelfish turning in the sunken city. In `encounters.png`, read each row from left to right to see the beginning, middle and end of an encounter.

New captures are written to `.build/visual` on every run. When a comparison fails, inspect the affected area alongside the reference. After an intentional visual change, review the new sheets, then run `node tests/visual.cjs --update` and inspect the resulting Git diff. To check a website build against the same references, add `--website=/path/to/site` pointing to the folder containing `aquarium.html`.

## Before publishing

- Check both downloads against SHA256SUMS.txt.
- In disposable Windows 10 and Windows 11 environments, test installation with and without a preinstalled runtime, cancellation, update and removal. Verify that sign-in and idle timeout preferences stay unchanged.
- Choose the screen saver in Windows. Check embedded preview, configuration, automatic start after idle, keyboard and mouse exit and sign-in on resume.
- Check mixed DPI and portrait displays, single and multiple monitors, sleep and resume. Check the Windows session locks according to system policy.
- Confirm that photos, notes and backup import survive application updates. Check audio on a single output.
- Compare CPU, GPU and memory use across the selectable frame rates during an extended tour.
- Verify the source archive contains no user profile, gallery or local build folders.

Run `node tests/attachments.cjs` to check the animated geometry of all 53 animal entries and both background fish models. The check measures contact between connected mesh surfaces before projection and verifies that the angelfish dorsal and anal fins share their roots with the body. An optional argument selects the path to the website aquarium scripts.

The fins.png reference shows the clownfish, lionfish, anglerfish, archerfish, flying fish and manta in their habitats. The attachment check also verifies shared body rings on several different fin profiles.
