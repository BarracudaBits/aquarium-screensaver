# Windows reads string resource 1 as the screen saver name. Keep the installed
# SCR path stable so existing users retain their selected screen saver.
param([Parameter(Mandatory)][string]$Path)
$ErrorActionPreference='Stop'
Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class SaverResource {
    [DllImport("kernel32", CharSet=CharSet.Unicode, SetLastError=true)]
    public static extern IntPtr BeginUpdateResource(string file, bool deleteExisting);
    [DllImport("kernel32", CharSet=CharSet.Unicode, SetLastError=true)]
    public static extern bool UpdateResource(IntPtr handle, IntPtr type, IntPtr name, ushort language, byte[] bytes, uint size);
    [DllImport("kernel32", CharSet=CharSet.Unicode, SetLastError=true)]
    public static extern bool EndUpdateResource(IntPtr handle, bool discard);
}
'@
$name='Aquarium'
# A string table block holds sixteen length-prefixed UTF-16 strings.
$data=New-Object byte[] (32+2*$name.Length)
$data[2]=$name.Length
[Text.Encoding]::Unicode.GetBytes($name).CopyTo($data,4)
$handle=[SaverResource]::BeginUpdateResource((Resolve-Path $Path).Path,$false)
if($handle -eq [IntPtr]::Zero){throw 'Cannot open the screen saver resources'}
$ok=[SaverResource]::UpdateResource($handle,[IntPtr]6,[IntPtr]1,0,$data,$data.Length)
if(![SaverResource]::EndUpdateResource($handle,(!$ok)) -or !$ok){throw 'Cannot write the screen saver name'}
