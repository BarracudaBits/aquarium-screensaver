using System;
using System.Globalization;
using System.Reflection;
[assembly: AssemblyTitle("Barracuda Bits Aquarium")]
[assembly: AssemblyProduct("Barracuda Bits Aquarium")]
[assembly: AssemblyCompany("Barracuda Bits")]
[assembly: AssemblyVersion("1.0.0.0")]
[assembly: AssemblyFileVersion("1.0.0.0")]
[assembly: AssemblyInformationalVersion("1.0.0")]

internal class Arguments
{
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
