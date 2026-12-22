using System;
using System.Globalization;
using System.Reflection;
using System.IO;
[assembly: AssemblyTitle("Barracuda Bits Aquarium")]
[assembly: AssemblyProduct("Barracuda Bits Aquarium")]
[assembly: AssemblyCompany("Barracuda Bits")]
[assembly: AssemblyVersion("1.1.0.0")]
[assembly: AssemblyFileVersion("1.1.0.0")]
[assembly: AssemblyInformationalVersion("1.1.0")]

internal class Arguments
{
    internal static void TraceSaver(string message)
    {
        try {
            string dir=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Barracuda Bits","Aquarium");
            Directory.CreateDirectory(dir);
            string path=Path.Combine(dir,"saver-start.log");
            if(File.Exists(path) && new FileInfo(path).Length>65536)File.WriteAllText(path,"");
            File.AppendAllText(path,DateTimeOffset.Now.ToString("o")+" "+message+Environment.NewLine);
        } catch(IOException) {} catch(UnauthorizedAccessException) {}
    }
    internal string Mode;
    internal IntPtr Owner;

    internal static Arguments Parse(string[] args, bool isSaver)
    {
        string[] pair = (args.Length == 0 ? (isSaver ? "/c" : "/desktop") : args[0])
            .Trim().ToLowerInvariant().TrimStart('/', '-').Split(':');
        string handle = pair.Length > 1 ? pair[1] : args.Length > 1 ? args[1] : "";
        long value;
        if (!Int64.TryParse(handle, NumberStyles.Integer, CultureInfo.InvariantCulture, out value)) value = 0;
        var result = new Arguments { Owner = new IntPtr(value) };
        switch (pair[0]) {
            case "p": result.Mode = "preview"; break;
            case "c": result.Mode = "settings"; break;
            case "s": result.Mode = "saver"; break;
            case "desktop": result.Mode = "desktop"; break;
            default: return null;
        }
        return result;
    }
}
