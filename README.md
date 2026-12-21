![Barracuda Bits Aquarium — animated Windows screensaver and interactive desktop aquarium](docs/banner.png)

<p align="center">
  <strong>Windows 10 &amp; 11 · x64 &nbsp; ◆ &nbsp; English &amp; German &nbsp; ◆ &nbsp; Runs offline</strong><br><br>
  <a href="https://barracudabits.de/aquarium">Try the web aquarium</a> &nbsp; · &nbsp;
  <a href="#installation">Installation</a> &nbsp; · &nbsp;
  <a href="#build-from-source">Build from source</a>
</p>

Follow a sea turtle through the kelp, watch a shoal cross open water or leave a quiet reef on your screen. The aquarium draws each scene in real time. Currents move the plants, light changes with the hour and occasional visitors swim through.

![A short recording of the reef running in screensaver mode](docs/reef.webp)

## Two ways to dive in

**Windows screensaver** takes over when your PC is idle. Choose one habitat or set up a tour. The controls disappear, audio starts muted by default and a mouse movement or key press returns control to Windows.

**Desktop Aquarium** opens in its own window. Click the water to feed the fish or select an animal to see its profile. Keep a field journal, take photographs and make a backup of your discoveries. The desktop app has its own sound mixer and an optional viewing tour.

| Desktop Aquarium | Field guide |
| --- | --- |
| [![Desktop controls in English](docs/desktop.jpg)](docs/desktop.jpg) | [![Field guide with undiscovered species](docs/guide.jpg)](docs/guide.jpg) |

## From the surface to the deep

| Kelp forest | Deep sea | Shipwreck |
| :---: | :---: | :---: |
| ![Sunlit kelp forest](docs/habitat-1.jpg) | ![Deep sea](docs/habitat-2.jpg) | ![Shipwreck](docs/habitat-3.jpg) |
| **Sunken city** | **Arctic** | **Christmas Cove** |
| ![Sunken city](docs/habitat-4.jpg) | ![Arctic](docs/habitat-5.jpg) | ![Underwater Christmas tree](docs/habitat-12.jpg) |

The full collection also includes the [coral reef](docs/habitat-0.jpg), mangroves, hydrothermal vents, underwater cave, seagrass meadow, [open ocean](docs/habitat-10.jpg) and basalt reef.

## Installation

1. [Build the Windows application](#build-from-source), then open `dist/BarracudaBitsAquarium-Setup-1.0.0-x64.exe`.
2. Run setup with administrator rights. If required, setup downloads the Microsoft WebView2 Evergreen Runtime.
3. Open **Screen Saver Settings** from the last setup page or search Windows for **Change screen saver**.
4. Select **Barracuda Bits Aquarium**, choose **Settings**, then **Preview**. Set your wait time and sign-in preference in Windows and select **Apply**.
5. For interactive use, open **Barracuda Bits → Desktop Aquarium** in the Start menu.

**Requirements** · Windows 10 version 2004 (build 19041) or later, or Windows 11, x64, .NET Framework 4.8 and [WebView2 Evergreen](https://developer.microsoft.com/microsoft-edge/webview2/). Use a current runtime. The application and installer are unsigned. The build writes SHA-256 checksums to `dist/SHA256SUMS.txt`.

**Portable** · Extract the ZIP from the build’s `dist` folder into one folder and open `BarracudaBitsAquarium.exe`. To test the screensaver, run `.\BarracudaBitsAquarium.scr /s` in PowerShell. Use `/c` to configure it. Keep the launcher and its neighboring files together. Use Setup for Windows integration.

**Uninstall** · Select a different screen saver or **None** in Windows, then remove Barracuda Bits Aquarium from Installed apps. Personal data stays in your profile.

## Make it yours

![Aquarium settings showing habitat thumbnails and individual durations](docs/settings.png)

- **Habitats** — Choose the stops on your tour, set a default interval and give individual habitats extra time. Disable seasonal filtering to visit Christmas Cove year-round.
- **Marine life** — Choose a lighting preset or follow local time. Adjust passing schools, natural events and rare visitors. Enable slow camera motion or shuffle the route.
- **Audio** — Mix water, music and sound effects. Windows previews stay silent and audio plays on the primary display only.
- **Display** — Choose matching habitats or a staggered tour. The primary display sets the timing. Select a rendering limit and 15, 30 or 60 FPS. Energy saver caps rendering at 720p and 15 FPS.

Windows retains control of screen lock and power management. Display sleep uses less power than rendering an aquarium.

### Desktop shortcuts

| Key | Action |
| --- | --- |
| F11 | Toggle full screen |
| ← / → | Previous or next habitat |
| H | Hide the controls |
| F | Enter photo mode |
| Space | Feed or take a photograph when the water has focus |
| M | Mute or unmute |
| Esc | Back out of a panel, leave photo mode or close the aquarium |

### Local data

The application loads its own files through a local WebView2 virtual host. Viewing the aquarium requires no account or internet connection. External species references open in your default browser when selected. The runtime can update independently.

Preferences, photos and field notes live in `%LOCALAPPDATA%\Barracuda Bits\Aquarium\WebView2`. Installed and portable copies use the same Windows profile. Use **Field guide → Journal → Backup with all photos** to export a copy before clearing your data.

## Build from source

On a Windows x64 machine with .NET Framework 4.8 and PowerShell, run `.\build.ps1` from a clean checkout. The build downloads pinned WebView2 SDK and Inno Setup packages from NuGet, checks their hashes and verifies the signature of Microsoft's runtime bootstrapper. Output goes to `dist`. No Visual Studio installation is required.

- `native/` contains the Windows launcher, embedded preview and monitor handling.
- `web/` contains the local renderer, settings, species data, sound synthesis and desktop tools.
- `installer.iss` defines the installer and Start menu entries.
- [Testing and release checklist](tests/README.md) covers automation and hardware checks.

## Credits and licensing

Created by [Barracuda Bits](https://barracudabits.de) with development and documentation assistance from OpenAI Codex.

Original program code is available under the [MIT License](LICENSE). Graphics, branding and music are reserved. See [artwork and third-party notices](ASSETS.md) before reusing assets.
