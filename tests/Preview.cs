// Exercise a real /p invocation without changing screen saver settings.
using System;
using System.IO;
using System.Windows.Forms;
using System.Drawing;
using System.Diagnostics;
using System.Runtime.InteropServices;
class PreviewTest
{
    [DllImport("user32.dll")] static extern IntPtr GetWindow(IntPtr parent,int kind);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd,out Rectangle rect);
    [STAThread]
    static int Main(string[] args)
    {
        if(args.Length<1) return 1;
        string path=Path.GetFullPath(args[0]);
        Environment.SetEnvironmentVariable("WEBVIEW2_USER_DATA_FOLDER",
            Path.Combine(Environment.CurrentDirectory,".build","preview-profile"));
        var parent=new Form {StartPosition=FormStartPosition.Manual, Location=new Point(-6000,0),
            ClientSize=new Size(220,145),ShowInTaskbar=false,FormBorderStyle=FormBorderStyle.None};
        parent.Show();
        var start=new ProcessStartInfo(path,"/p "+parent.Handle.ToInt64()) { UseShellExecute=false };
        using(var process=Process.Start(start)){
            var timer=new Timer {Interval=100};
            var elapsed=Stopwatch.StartNew();
            bool sized=false,resized=false;
            timer.Tick+=delegate{
                var child=GetWindow(parent.Handle,5);
                Rectangle rect;
                if(child!=IntPtr.Zero && GetClientRect(child,out rect)){
                    if(rect.Width==220 && rect.Height==145 && elapsed.ElapsedMilliseconds>1900){
                        sized=true; parent.ClientSize=new Size(285,172);
                    }
                    if(rect.Width==285 && rect.Height==172)resized=true;
                }
                if(process.HasExited||elapsed.ElapsedMilliseconds>6500||(resized&&elapsed.ElapsedMilliseconds>3000))
                    parent.Close();
            };
            timer.Start(); Application.Run(parent);timer.Dispose();
            bool clean=process.WaitForExit(4500);
            Console.WriteLine("Embedded: {0}, resized: {1}, exited with parent: {2}",sized,resized,clean);
            return sized&&resized&&clean&&process.ExitCode==0 ? 0 : 1;
        }
    }
}
