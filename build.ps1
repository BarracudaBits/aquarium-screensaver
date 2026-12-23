# Windows x64, Windows PowerShell 5.1 or PowerShell 7
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
[Net.ServicePointManager]::SecurityProtocol=[Net.SecurityProtocolType]::Tls12
$version=[regex]::Match((Get-Content native/Arguments.cs -Raw),'AssemblyInformationalVersion\("([0-9.]+)"\)').Groups[1].Value
if(!$version){throw 'Missing Windows version'}
$base="BarracudaBitsAquarium-Portable-$version-x64"
if(Test-Path '.build\release'){throw 'Use a clean checkout or move the previous .build\release folder first.'}
New-Item -ItemType Directory -Force -Path '.build\release','dist' | Out-Null
function Get-PinnedPackage($id,$ver,$name,$hash){
    $archive=".build\$name.zip"
    if(!(Test-Path $archive)){
        Invoke-WebRequest "https://api.nuget.org/v3-flatcontainer/$id/$ver/$id.$ver.nupkg" -OutFile $archive -UseBasicParsing
    }
    if((Get-FileHash $archive).Hash -ne $hash){throw "Unexpected checksum for $id"}
    Expand-Archive -LiteralPath $archive -DestinationPath ".build\$name" -Force
}
Get-PinnedPackage 'microsoft.web.webview2' '1.0.3967.48' 'wv' 'C66357AC7F324EC9BCAFE5241706A023B4122D8C22300C31DE4B0EB220DB689E'
Get-PinnedPackage 'tools.innosetup' '6.7.3' 'inno' 'F780898E402FF80612CC8D9FCB8C6E02932BD1CB4C900FFDAA31F9341CFB49F4'
if(!(Test-Path .build\bootstrap.exe)){
    Invoke-WebRequest 'https://go.microsoft.com/fwlink/p/?LinkId=2124703' -OutFile .build\bootstrap.exe -UseBasicParsing
}
$sig=Get-AuthenticodeSignature .build\bootstrap.exe
if($sig.Status -ne 'Valid' -or $sig.SignerCertificate.Subject -notlike 'CN=Microsoft Corporation,*'){throw 'Invalid Microsoft signature'}
$bin='.build\release'
Copy-Item -Recurse web $bin
Copy-Item native/Aquarium.png "$bin/web/aquarium.png" -Force
$index=Join-Path $PWD "$bin/web/index.html"
[IO.File]::WriteAllText($index,([IO.File]::ReadAllText($index)).Replace('<title>Barracuda Bits Aquarium</title>', '<title>Aquarium</title>'))
Copy-Item LICENSE,ASSETS.md,START.txt $bin
Copy-Item .build\wv\LICENSE.txt "$bin\WebView2-LICENSE.txt"
Copy-Item .build\wv\NOTICE.txt "$bin\WebView2-NOTICE.txt"
Copy-Item .build\wv\lib\net462\Microsoft.Web.WebView2.Core.dll,.build\wv\lib\net462\Microsoft.Web.WebView2.WinForms.dll,.build\wv\runtimes\win-x64\native\WebView2Loader.dll $bin
$csc="$env:windir\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
$flags='/nologo','/target:winexe','/platform:x64','/optimize+','/codepage:65001','/win32manifest:native\app.manifest','/win32icon:native\Aquarium.ico'
& $csc @flags "/out:$bin\Aquarium.exe" "/r:$bin\Microsoft.Web.WebView2.Core.dll" "/r:$bin\Microsoft.Web.WebView2.WinForms.dll" /r:System.Net.Http.dll /r:System.Runtime.Serialization.dll native\Arguments.cs native\Updates.cs native\Aquarium.cs
if($LASTEXITCODE){throw 'Application build failed'}
& $csc @flags "/out:$bin\Aquarium.scr" native\Arguments.cs native\Launcher.cs
if($LASTEXITCODE){throw 'Screen saver build failed'}
& "$PSScriptRoot/native/Set-SaverName.ps1" "$bin/Aquarium.scr"
& .\.build\inno\tools\ISCC.exe /Qp "/DAppVer=$version" "/DAppBuild=$([Diagnostics.FileVersionInfo]::GetVersionInfo((Resolve-Path "$bin/Aquarium.exe")).FileVersion)" installer.iss
if($LASTEXITCODE){throw 'Setup build failed'}
Compress-Archive -Path "$bin\*" -DestinationPath "dist\$base.zip" -Force
$items="dist\BarracudaBitsAquarium-Setup-$version-x64.exe","dist\$base.zip"
$items | ForEach-Object { (Get-FileHash $_).Hash.ToLowerInvariant()+'  '+(Split-Path $_ -Leaf) } | Set-Content dist\SHA256SUMS.txt -Encoding ascii
Get-Content dist\SHA256SUMS.txt
