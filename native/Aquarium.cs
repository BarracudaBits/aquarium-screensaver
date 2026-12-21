using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Globalization;
using System.IO;
using System.Runtime.InteropServices;
using System.Threading.Tasks;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

internal class Aquarium : ApplicationContext
{
    [DllImport("user32.dll")] static extern bool IsWindow(IntPtr hwnd);
    [DllImport("user32.dll")] static extern bool GetClientRect(IntPtr hwnd, out Rectangle rect);
    [DllImport("user32.dll")] static extern IntPtr SetParent(IntPtr child, IntPtr parent);
    [DllImport("user32.dll")] static extern int GetWindowLong(IntPtr hwnd, int index);
    [DllImport("user32.dll")] static extern int SetWindowLong(IntPtr hwnd, int index, int value);
    [DllImport("user32.dll")] static extern bool GetLastInputInfo(ref InputInfo info);
    [StructLayout(LayoutKind.Sequential)] struct InputInfo { public uint size, time; }
    class Owner : IWin32Window { public IntPtr Handle {get;set;} }
    readonly List<Form> windows = new List<Form>();
    readonly List<WebView2> views = new List<WebView2>();
    readonly Timer timer = new Timer { Interval = 65 };
    readonly bool saver, preview, settings;
    readonly Arguments command;
    Point origin = Cursor.Position;
    readonly long epoch = DateTimeOffset.UtcNow.ToUnixTimeMilliseconds();
    readonly string lang = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "de" ? "de" : "en";
    readonly string root = Application.StartupPath;
    readonly Stopwatch startup = Stopwatch.StartNew();
    const string Site = "https://aquarium.example/";
    InputInfo last = new InputInfo { size = 8 };
    bool exiting, htmlFullscreen, inputArmed;
    int ready;
    Rectangle windowed;
    FormWindowState previousState;

    [STAThread]
    static void Main(string[] args)
    {
        var command = Arguments.Parse(args, false);
        if (command == null || (command.Mode == "preview" && !IsWindow(command.Owner))) return;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        CoreWebView2Environment.SetLoaderDllFolderPath(Application.StartupPath);
        using (var context = new Aquarium(command)) Application.Run(context);
    }

    internal Aquarium(Arguments cmd)
    {
        command = cmd;
        saver = cmd.Mode == "saver";
        preview = cmd.Mode == "preview";
        settings = cmd.Mode == "settings";
        if(saver)Arguments.TraceSaver("Creating saver windows");
        if (saver) Cursor.Hide();
        var monitors = new List<Screen>(Screen.AllScreens);
        monitors.Sort((a,b) => b.Primary.CompareTo(a.Primary));
        for (int i = 0; i < (saver ? monitors.Count : 1); i++) {
            var form = new Form {
                Text = "Barracuda Bits Aquarium" + (settings ? (lang=="de" ? " · Einstellungen" : " · Settings") : ""),
                Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath),
                BackColor = Color.FromArgb(4,19,36), StartPosition = FormStartPosition.Manual,
                ShowInTaskbar = !preview && !saver, TopMost = saver,
                FormBorderStyle = saver || preview ? FormBorderStyle.None : FormBorderStyle.Sizable
            };
            var web = new WebView2 { Dock = DockStyle.Fill, DefaultBackgroundColor = form.BackColor };
            form.Controls.Add(web);
            windows.Add(form);
            views.Add(web);
            if (preview) {
                var h = form.Handle;
                SetWindowLong(h,-16,(GetWindowLong(h,-16) & ~unchecked((int)0x80000000)) | 0x40000000);
                SetParent(h,cmd.Owner);
                ResizePreview();
            } else if (saver) form.Bounds = monitors[i].Bounds;
            else {
                var area = (IsWindow(cmd.Owner) ? Screen.FromHandle(cmd.Owner) : Screen.FromPoint(origin)).WorkingArea;
                float scale;
                using (var g = form.CreateGraphics()) scale = g.DpiX / 96f;
                form.MinimumSize = new Size(Math.Min(540,area.Width),Math.Min(420,area.Height));
                form.Size = new Size(Math.Min(area.Width,(int)((settings?1000:1280)*scale)),
                                     Math.Min(area.Height,(int)((settings?758:800)*scale)));
                form.Location = new Point(area.Left+(area.Width-form.Width)/2,area.Top+(area.Height-form.Height)/2);
            }
            form.FormClosing += (o,e) => {
                if (!exiting && e.CloseReason == CloseReason.UserClosing) {
                    e.Cancel = true;
                    Stop();
                }
            };
            form.FormClosed += delegate { Stop(); };
            if (settings && IsWindow(cmd.Owner)) form.Show(new Owner { Handle=cmd.Owner });
            else form.Show();
        }
        timer.Tick += Watch;
        timer.Start();
        windows[0].BeginInvoke(new Action(Initialize));
    }

    void ResizePreview()
    {
        Rectangle r;
        if (GetClientRect(command.Owner,out r)) windows[0].Bounds = r;
    }

    void Watch(object sender, EventArgs e)
    {
        if (exiting) return;
        if (ready < views.Count && startup.Elapsed.TotalSeconds > 25) {
            Failure(lang=="de"?"Das Aquarium konnte nicht geladen werden.":"Aquarium failed to load.");return;
        }
        if (preview) {
            if (!IsWindow(command.Owner)) Stop(); else ResizePreview();
        }
        if (!saver) return;
        if (Screen.AllScreens.Length != windows.Count) {
            Arguments.TraceSaver("Display configuration changed");Stop();return;
        }
        if (!inputArmed) {
            // Explorer may still be delivering the click that launched the SCR.
            // Take a fresh baseline once the aquarium is visible and the button is up.
            // Keep a slow WebView startup dismissible as well.
            if (startup.ElapsedMilliseconds < 2000 &&
                (ready < views.Count || startup.ElapsedMilliseconds < SystemInformation.DoubleClickTime ||
                 Control.MouseButtons != MouseButtons.None)) return;
            origin=Cursor.Position;
            if(!GetLastInputInfo(ref last))return;
            inputArmed=true;
            return;
        }
        var info = new InputInfo { size=8 };
        var p = Cursor.Position;
        if(Math.Abs(p.X-origin.X)+Math.Abs(p.Y-origin.Y)>4 ||
            (GetLastInputInfo(ref info) && info.time!=last.time)) {
            Arguments.TraceSaver("Native input at "+startup.ElapsedMilliseconds+" ms; ready "+ready+"/"+views.Count);
            Stop();
        }
    }

    // A previous WebView2 browser can still be releasing the profile during a rapid relaunch.
    async Task<CoreWebView2Environment> OpenEnvironment(string data)
    {
        for (int attempt=0;;attempt++) {
            try {
                var environment=await CoreWebView2Environment.CreateAsync(null,data,
                    new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required"));
                if(exiting)return null;
                await views[0].EnsureCoreWebView2Async(environment);
                return environment;
            } catch (Exception ex) {
                if (exiting || attempt>=3 || (ex.HResult!=unchecked((int)0x80070020) &&
                    ex.HResult!=unchecked((int)0x80070021))) throw;
            }
            await Task.Delay(250*(attempt+1));
            if(exiting)return null;
        }
    }

    async void Initialize()
    {
        try {
            var data = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                "Barracuda Bits","Aquarium","WebView2");
            var env = await OpenEnvironment(data);
            for (int i=0;i<views.Count&&!exiting;i++) {
                var web=views[i];
                if(i!=0)await web.EnsureCoreWebView2Async(env);
                if (exiting) return;
                var core=web.CoreWebView2;
                core.SetVirtualHostNameToFolderMapping("aquarium.example", Path.Combine(root,"web"),
                    CoreWebView2HostResourceAccessKind.Deny);
                core.Settings.AreDefaultContextMenusEnabled=false;
                core.Settings.AreDevToolsEnabled=false;
                core.Settings.AreBrowserAcceleratorKeysEnabled=false;
                core.Settings.IsStatusBarEnabled=false;
                core.Settings.IsZoomControlEnabled=false;
                core.Settings.AreHostObjectsAllowed=false;
                core.Settings.IsPinchZoomEnabled=false;
                core.IsMuted=preview || i>0;
                core.NavigationStarting += (o,n)=>{
                    n.Cancel=!n.Uri.StartsWith(Site+"index.html?",StringComparison.Ordinal)
                        && !(command.Mode=="desktop" && n.Uri.StartsWith("blob:"+Site,StringComparison.Ordinal));
                };
                core.NavigationCompleted += (o,n)=>{ if(!n.IsSuccess&&!exiting&&ready==0) Failure(n.WebErrorStatus.ToString()); };
                core.PermissionRequested += (o,p)=>{p.State=CoreWebView2PermissionState.Deny;};
                core.DownloadStarting += (o,d)=>{d.Cancel=saver||preview||settings;};
                core.NewWindowRequested += (o,n)=>{
                    n.Handled=true;
                    Uri url;
                    if(command.Mode=="desktop" && n.IsUserInitiated && Uri.TryCreate(n.Uri,UriKind.Absolute,out url)
                        && url.Scheme=="https" && url.Host!="aquarium.example") {
                        try { Process.Start(new ProcessStartInfo(url.AbsoluteUri){ UseShellExecute=true }); }
                        catch (Exception ex) { MessageBox.Show(ex.Message); }
                    }
                };
                core.WebMessageReceived += Message;
                if(command.Mode=="desktop") core.ContainsFullScreenElementChanged += delegate {
                    if(core.ContainsFullScreenElement) {
                        htmlFullscreen=windows[0].FormBorderStyle!=FormBorderStyle.None;
                        if(htmlFullscreen)ToggleFullscreen();
                    } else if(htmlFullscreen) {
                        htmlFullscreen=false;
                        if(windows[0].FormBorderStyle==FormBorderStyle.None)ToggleFullscreen();
                    }
                };
                core.ProcessFailed += (o,f)=>{
                    if(f.ProcessFailedKind==CoreWebView2ProcessFailedKind.RenderProcessExited ||
                       f.ProcessFailedKind==CoreWebView2ProcessFailedKind.BrowserProcessExited) Failure("WebView2: "+f.ProcessFailedKind);
                };
                core.Navigate(Site+"index.html?mode="+command.Mode+"&lang="+lang+"&screen="+i+"&start="+epoch);
            }
        } catch(Exception ex) { if(!exiting) Failure(ex.Message+" (0x"+ex.HResult.ToString("X8")+")"); }
    }

    void Message(object sender, CoreWebView2WebMessageReceivedEventArgs e)
    {
        if(exiting || !e.Source.StartsWith(Site,StringComparison.Ordinal)) return;
        string msg=e.TryGetWebMessageAsString();
        if(msg=="ready"){
            ready++;
            if(saver)Arguments.TraceSaver("Rendered "+ready+"/"+views.Count+" after "+startup.ElapsedMilliseconds+" ms");
        }
        if(saver&&msg=="exit")Arguments.TraceSaver("Web input requested exit");
        if(saver && msg=="saver-pointer" && inputArmed)Stop();
        if(msg=="exit" || msg=="saved") Stop();
        if(msg.StartsWith("error:") && ready==0) Failure(msg.Substring(6));
        if(msg=="fullscreen" && command.Mode=="desktop") ToggleFullscreen();
    }
    void ToggleFullscreen()
    {
        var f=windows[0];
        if(f.FormBorderStyle==FormBorderStyle.None){
            f.FormBorderStyle=FormBorderStyle.Sizable; f.Bounds=windowed; f.WindowState=previousState;
        }else{
            var bounds=Screen.FromControl(f).Bounds;
            previousState=f.WindowState; f.WindowState=FormWindowState.Normal; windowed=f.Bounds;
            f.FormBorderStyle=FormBorderStyle.None; f.Bounds=bounds;
        }
    }
    void Failure(string reason)
    {
        if(exiting)return;
        Stop(reason);
    }
    void Stop(string failure=null)
    {
        if(exiting)return;
        exiting=true;
        if(saver&&failure!=null)Arguments.TraceSaver("Failure: "+failure);
        timer.Stop();
        if(saver) Cursor.Show();
        foreach(var f in windows) if(!f.IsDisposed) f.Hide();
        foreach(var view in views) if(!view.IsDisposed && view.CoreWebView2!=null)
            try { view.CoreWebView2.PostWebMessageAsString("fade"); } catch (Exception) {}
        // Leave the WebView2 event callback before disposing its controller.
        var finish=new Timer { Interval=saver?220:50 };
        finish.Tick+=delegate {
            finish.Dispose();
            foreach(var f in windows) f.Dispose();
            if(failure!=null) {
                try {
                    string folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),"Barracuda Bits","Aquarium");
                    Directory.CreateDirectory(folder);
                    File.WriteAllText(Path.Combine(folder,"last-error.txt"),DateTimeOffset.Now.ToString("o")+" "+command.Mode+Environment.NewLine+failure);
                } catch(IOException) {} catch(UnauthorizedAccessException) {}
                if(!saver&&!preview)MessageBox.Show(failure,"Barracuda Bits Aquarium",MessageBoxButtons.OK,MessageBoxIcon.Error);
            }
            timer.Dispose(); ExitThread();
        };
        finish.Start();
    }
}
