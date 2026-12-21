using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

// The only file copied to System32. The UI and WebView2 stay in Program Files.
internal static class Launcher
{
    [STAThread]
    static void Main(string[] args)
    {
        var cmd = Arguments.Parse(args, true);
        if (cmd == null) return;
        if(cmd.Mode=="saver")Arguments.TraceSaver("SCR /s");
        var app = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.ProgramFiles),
            "Barracuda Bits", "Aquarium", "BarracudaBitsAquarium.exe");
        // The extracted portable edition has its own adjacent copy.
        if (!String.Equals(Application.StartupPath, Environment.SystemDirectory, StringComparison.OrdinalIgnoreCase))
            app = Path.Combine(Application.StartupPath, "BarracudaBitsAquarium.exe");
        string option = cmd.Mode == "preview" ? "/p " + cmd.Owner.ToInt64() :
                        cmd.Mode == "settings" ? "/c " + cmd.Owner.ToInt64() : "/s";
        try {
            using (var child = Process.Start(new ProcessStartInfo(app, option) {
                UseShellExecute = false, WorkingDirectory = Path.GetDirectoryName(app)
            })) {
                child.WaitForExit();
                if(cmd.Mode=="saver")Arguments.TraceSaver("SCR child exit "+child.ExitCode);
            }
        } catch (Exception ex) {
            Arguments.TraceSaver("Launcher: "+ex.Message);
            if (cmd.Mode == "settings") MessageBox.Show(ex.Message, "Barracuda Bits Aquarium");
        }
    }
}
