![Barracuda Bits Aquarium — animated screensaver and interactive desktop aquarium](docs/banner-rounded.svg)

<p align="center">
  <a href="https://github.com/BarracudaBits/aquarium-screensaver/releases"><img alt="Release v1.1.0" src="https://img.shields.io/badge/release-v1.1.0-087e87?style=flat-square"></a>
  <a href="https://github.com/BarracudaBits/aquarium-screensaver/releases/tag/v1.1.0"><img alt="Windows 10 and 11, x64 release" src="https://img.shields.io/badge/Windows_10_%2F_11-x64-1675bf?style=flat-square"></a>
  <a href="https://github.com/BarracudaBits/aquarium-screensaver/releases/tag/v1.1.0"><img alt="Linux DEB release" src="https://img.shields.io/badge/Linux-DEB-1675bf?style=flat-square"></a>
  <img alt="English and German" src="https://img.shields.io/badge/Language-EN_%2F_DE-486581?style=flat-square">
  <a href="LICENSE"><img alt="Code license: MIT" src="https://img.shields.io/badge/Code_license-MIT-087e87?style=flat-square"></a>
</p>
<p align="center">
  <a href="https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.1.0/BarracudaBitsAquarium-Setup-1.1.0-x64.exe">Download for Windows</a> &nbsp; · &nbsp;
  <a href="https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.1.0/barracuda-aquarium_1.1.0_all.deb">Download for Linux</a><br><br>
  <a href="https://barracudabits.de/aquarium">Try the web aquarium</a> &nbsp; · &nbsp;
  <a href="#installation">Installation</a> &nbsp; · &nbsp;
  <a href="#build-from-source">Build from source</a>
</p>

Follow a sea turtle through the kelp, watch a shoal cross open water or leave a quiet reef on your screen. The aquarium draws each scene in real time. Currents move the plants, light changes with the hour and occasional visitors swim through.

<p align="center">
  <img src="docs/reef.webp" alt="A short recording of the reef running in screensaver mode"><br>
  <a href="https://www.youtube.com/watch?v=TeYTwwdyGSw">Watch all 12 habitats on YouTube · 32:24</a>
</p>

## Two ways to dive in

**Screensaver** takes over when your PC is idle. Choose one habitat or set up a tour. Windows and XScreenSaver on Linux manage activation and dismissal.

**Desktop Aquarium** opens in its own window. Click the water to feed the fish or select an animal to see its profile. Keep a field journal, take photographs and make a backup of your discoveries. The desktop app has its own sound mixer and an optional viewing tour.

<table width="100%">
<tr>
  <th width="50%" align="center">Desktop Aquarium</th>
  <th width="50%" align="center">Field guide</th>
</tr>
<tr>
  <td width="50%"><a href="docs/desktop.jpg"><img src="docs/desktop.jpg" width="100%" alt="Desktop controls in English"></a></td>
  <td width="50%"><a href="docs/guide.jpg"><img src="docs/guide.jpg" width="100%" alt="Field guide with undiscovered species"></a></td>
</tr>
</table>

## From the surface to the deep

<table width="100%">
<tr>
  <th width="33.3333%" align="center">Kelp forest</th>
  <th width="33.3333%" align="center">Deep sea</th>
  <th width="33.3333%" align="center">Ship&shy;wreck</th>
</tr>
<tr>
  <td width="33.3333%"><a href="docs/habitat-1.jpg"><img src="docs/habitat-1.jpg" width="100%" alt="Sunlit kelp forest"></a></td>
  <td width="33.3333%"><a href="docs/habitat-2.jpg"><img src="docs/habitat-2.jpg" width="100%" alt="Deep sea"></a></td>
  <td width="33.3333%"><a href="docs/habitat-3.jpg"><img src="docs/habitat-3.jpg" width="100%" alt="Shipwreck"></a></td>
</tr>
<tr>
  <th width="33.3333%" align="center">Sunken city</th>
  <th width="33.3333%" align="center">Arctic</th>
  <th width="33.3333%" align="center">Hydro&shy;thermal vents</th>
</tr>
<tr>
  <td width="33.3333%"><a href="docs/habitat-4.jpg"><img src="docs/habitat-4.jpg" width="100%" alt="Sunken city"></a></td>
  <td width="33.3333%"><a href="docs/habitat-5.jpg"><img src="docs/habitat-5.jpg" width="100%" alt="Arctic"></a></td>
  <td width="33.3333%"><a href="docs/habitat-7.jpg"><img src="docs/habitat-7.jpg" width="100%" alt="Fish swimming between glowing vent chimneys on the seafloor"></a></td>
</tr>
</table>

The tour also visits the [coral reef](docs/habitat-0.jpg), mangroves, an underwater cave, a seagrass meadow, the open ocean and a basalt reef.

## Installation

### Windows

1. Download the [Windows installer](https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.1.0/BarracudaBitsAquarium-Setup-1.1.0-x64.exe) and open it.
2. Run setup with administrator rights. If required, setup downloads the Microsoft WebView2 Evergreen Runtime.
3. Open **Screen Saver Settings** from the last setup page or search Windows for **Change screen saver**.
4. Select **Aquarium**, choose **Settings**, then **Preview**. Set your wait time and sign-in preference in Windows and select **Apply**.
5. For interactive use, open **Barracuda Bits → Aquarium** in the Start menu.

**Windows updates** · If you installed the original 1.1.0, run the refreshed 1.1.0 installer once to enable update checks. Open **Aquarium** from Start to check for a newer stable Windows package. The installed app checks GitHub once a day after a successful check. You can also use **Aquarium settings → Display → Check for updates**. Confirm to download the installer and approve the Windows prompt. Setup reopens the aquarium or settings after installation. Preview, screen saver and portable sessions work offline. The portable build uses `Aquarium.exe` and `Aquarium.scr`.

**Requirements** · Windows 10 version 2004 (build 19041) or later, or Windows 11, x64, .NET Framework 4.8 and [WebView2 Evergreen](https://developer.microsoft.com/microsoft-edge/webview2/). Use a current runtime. The application and installer are unsigned. The build writes SHA-256 checksums to `dist/SHA256SUMS.txt`.

**Portable** · Extract the [portable ZIP](https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.1.0/BarracudaBitsAquarium-Portable-1.1.0-x64.zip) into one folder and open `Aquarium.exe`. To test the screensaver, run `.\Aquarium.scr /s` in PowerShell. Use `/c` to configure it. Keep the launcher and its neighboring files together. Use Setup for Windows integration.

**Uninstall** · Select a different screen saver or **None** in Windows, then remove Aquarium from Installed apps. Personal data stays in your profile.

### Linux

Download [the Debian package](https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.1.0/barracuda-aquarium_1.1.0_all.deb). In the download directory, run:

```sh
sudo apt install ./barracuda-aquarium_1.1.0_all.deb
```

Open **Barracuda Bits Aquarium** from your application menu or run `barracuda-aquarium`. Configure the screensaver with `barracuda-aquarium --settings`. The desktop supports X11 and Wayland. The screensaver requires an X11 session with XScreenSaver. The package uses the distribution's GTK 3 and WebKitGTK 4.1 libraries. Tested on Ubuntu 24.04 x64.

For X11 screensaver integration, install `xscreensaver` and start `xscreensaver-settings` once to create your preferences. Close its settings window and add the following entry to the **programs** list in `~/.xscreensaver`, before its last entry:

```text
        "Barracuda Bits Aquarium"  /usr/bin/barracuda-aquarium -root \n\
```

Reopen `xscreensaver-settings`, select **Barracuda Bits Aquarium** and click **Preview**. XScreenSaver must be running to activate it on idle. To remove the application, run `sudo apt remove barracuda-aquarium` and remove its entry from your XScreenSaver list.

## Make it yours

![Aquarium settings showing habitat thumbnails and individual durations](docs/settings.png)

- **Habitats** — Choose the stops on your tour, set a default interval and give individual habitats extra time. Christmas Cove is available from November 1 through December 31, according to the device’s local date. If it is the only selected stop, the coral reef takes its place outside the season.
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

The application loads its own files using WebView2 on Windows and WebKitGTK on Linux. Viewing the aquarium requires no account or internet connection. External species references open in your default browser when selected.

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
