[Setup]
AppId=BarracudaBits.Aquarium
AppName=Aquarium
AppVersion={#AppVer}
AppPublisher=Barracuda Bits
AppPublisherURL=https://barracudabits.de/aquarium
VersionInfoVersion={#AppBuild}
VersionInfoProductTextVersion={#AppVer}
DefaultDirName={autopf}\Barracuda Bits\Aquarium
DisableDirPage=yes
UsePreviousAppDir=no
DisableProgramGroupPage=yes
PrivilegesRequired=admin
ArchitecturesAllowed=x64os
ArchitecturesInstallIn64BitMode=x64os
MinVersion=10.0.19041
UninstallDisplayIcon={app}\Aquarium.exe
SetupIconFile=native\Aquarium.ico
OutputDir=dist
OutputBaseFilename=BarracudaBitsAquarium-Setup-{#AppVer}-x64
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
DisableWelcomePage=no
CloseApplications=yes

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"
Name: "de"; MessagesFile: "compiler:Languages\German.isl"

[CustomMessages]
en.Settings=Aquarium settings
de.Settings=Aquarium-Einstellungen
en.Select=Open Windows screen saver settings
de.Select=Windows-Bildschirmschonereinstellungen öffnen
en.Missing=WebView2 could not be installed. Check your internet connection or install the Microsoft WebView2 Evergreen Runtime and retry.
de.Missing=WebView2 konnte nicht installiert werden. Prüfe die Internetverbindung oder installiere die Microsoft WebView2 Evergreen Runtime und versuche es erneut.
en.Notice=Setup will install the desktop aquarium and a Windows screen saver. If the Microsoft WebView2 Runtime is missing, setup will download and install it. Your screen saver and sign-in preferences stay unchanged.
de.Notice=Das Setup installiert das Desktop-Aquarium und einen Windows-Bildschirmschoner. Fehlt die Microsoft WebView2-Laufzeit, wird sie heruntergeladen und installiert. Die bisherigen Bildschirmschoner- und Anmeldeeinstellungen bleiben erhalten.

[Files]
Source: ".build\bootstrap.exe"; Flags: dontcopy
Source: ".build\release\Aquarium.scr"; DestDir: "{sys}"; DestName: "BarracudaBitsAquarium.scr"; Flags: ignoreversion
Source: ".build\release\*"; Excludes: "*.scr"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion

[InstallDelete]
Type: files; Name: "{app}\BarracudaBitsAquarium.exe"
Type: files; Name: "{autoprograms}\Barracuda Bits\Desktop Aquarium.lnk"

[Icons]
Name: "{autoprograms}\Barracuda Bits\Aquarium"; Filename: "{app}\Aquarium.exe"
Name: "{autoprograms}\Barracuda Bits\{cm:Settings}"; Filename: "{app}\Aquarium.exe"; Parameters: "/c"

[Run]
Filename: "{sys}\control.exe"; Parameters: "desk.cpl,,1"; Description: "{cm:Select}"; Flags: postinstall nowait skipifsilent runasoriginaluser
Filename: "{app}\Aquarium.exe"; Description: "Aquarium"; Flags: postinstall nowait skipifsilent unchecked runasoriginaluser

Filename: "{app}\Aquarium.exe"; Flags: nowait runasoriginaluser; Check: RestartDesktop
Filename: "{app}\Aquarium.exe"; Parameters: "/c"; Flags: nowait runasoriginaluser; Check: RestartSettings

[Code]
function RestartDesktop: Boolean;
begin
  Result := ExpandConstant('{param:AQUARIUMUPDATE|}') = 'desktop';
end;

function RestartSettings: Boolean;
begin
  Result := ExpandConstant('{param:AQUARIUMUPDATE|}') = 'settings';
end;

procedure InitializeWizard;
begin
  WizardForm.WelcomeLabel2.Caption := CustomMessage('Notice');
end;

function HasRuntime: Boolean;
var
  Version: String;
begin
  Result := RegQueryStringValue(HKLM32,
    'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}', 'pv', Version)
    and (StrToIntDef(Copy(Version, 1, Pos('.', Version)-1),0) >= 122);
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  Code: Integer;
begin
  Result := '';
  if not HasRuntime then begin
    ExtractTemporaryFile('bootstrap.exe');
    if not Exec(ExpandConstant('{tmp}\bootstrap.exe'), '/silent /install', '', SW_HIDE, ewWaitUntilTerminated, Code)
       or not HasRuntime then Result := CustomMessage('Missing');
  end;
end;
