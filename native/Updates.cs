using System;
using System.Diagnostics;
using System.IO;
using System.Net;
using System.Net.Http;
using System.Reflection;
using System.Runtime.Serialization;
using System.Runtime.Serialization.Json;
using System.Security.Cryptography;
using System.Text.RegularExpressions;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.Win32;

internal static class Updates
{
    const string Repo = "BarracudaBits/aquarium-screensaver";
    const string UninstallKey = @"SOFTWARE\Microsoft\Windows\CurrentVersion\Uninstall\BarracudaBits.Aquarium_is1";
    const string Preferences = @"Software\Barracuda Bits\Aquarium";
    static readonly HttpClient Client = new HttpClient(new HttpClientHandler { AllowAutoRedirect = false });
    internal static readonly Version Current = new Version(Assembly.GetExecutingAssembly().GetName().Version.ToString(3));

    [DataContract] internal class Asset
    {
        [DataMember] public string name { get; set; }
        [DataMember] public string label { get; set; }
        [DataMember] public string digest { get; set; }
        [DataMember] public string state { get; set; }
        [DataMember] public long size { get; set; }
    }
    [DataContract] internal class Release
    {
        [DataMember] public string tag_name { get; set; }
        [DataMember] public bool draft { get; set; }
        [DataMember] public bool prerelease { get; set; }
        [DataMember] public Asset[] assets { get; set; }
    }
    internal class Package
    {
        public Version Version;
        public string Hash;
        public long Size;
        public Uri Url;
    }

    internal static bool Installed(string directory)
    {
        using (var key = Registry.LocalMachine.OpenSubKey(UninstallKey)) {
            string value = key == null ? null : key.GetValue("InstallLocation") as string;
            return !String.IsNullOrEmpty(value) && String.Equals(Path.GetFullPath(value).TrimEnd('\\'),
                Path.GetFullPath(directory).TrimEnd('\\'), StringComparison.OrdinalIgnoreCase);
        }
    }
    internal static bool Due()
    {
        using (var key = Registry.CurrentUser.OpenSubKey(Preferences)) {
            long now = DateTime.UtcNow.Ticks;
            object value = key == null ? null : key.GetValue("UpdateChecked");
            return !(value is long) || (long)value > now || now - (long)value >= TimeSpan.TicksPerDay;
        }
    }
    internal static void MarkChecked()
    {
        using (var key = Registry.CurrentUser.CreateSubKey(Preferences))
            key.SetValue("UpdateChecked", DateTime.UtcNow.Ticks, RegistryValueKind.QWord);
    }
    internal static Package Select(Release[] releases, Version installed)
    {
        Package best = null;
        foreach (var release in releases) {
            if (release == null || release.draft || release.prerelease || release.assets == null) continue;
            var tag = Regex.Match(release.tag_name ?? "", @"\A(?:windows-)?v(\d+\.\d+\.\d+)\z");
            Version version;
            if (!tag.Success || !Version.TryParse(tag.Groups[1].Value, out version)) continue;
            string filename = "BarracudaBitsAquarium-Setup-" + version + "-x64.exe";
            foreach (var asset in release.assets) {
                if (asset == null || asset.state != "uploaded" || asset.name != filename) continue;
                var buildLabel = Regex.Match(asset.label ?? "", @"\bbuild ([0-9]+)\z", RegexOptions.IgnoreCase);
                int revision = 0;
                if (buildLabel.Success && !Int32.TryParse(buildLabel.Groups[1].Value, out revision)) continue;
                var build = new Version(version.Major, version.Minor, version.Build, revision);
                var local = installed.Revision < 0 ? new Version(installed.Major, installed.Minor, installed.Build, 0) : installed;
                if (build <= local || (best != null && build <= best.Version)) continue;
                if (!Regex.IsMatch(asset.digest ?? "", @"\Asha256:[a-fA-F0-9]{64}\z") ||
                    asset.size <= 0 || asset.size > 256L * 1024 * 1024) throw new InvalidDataException();
                best = new Package { Version = build, Hash = asset.digest.Substring(7), Size = asset.size,
                    Url = new Uri("https://github.com/" + Repo + "/releases/download/" + release.tag_name + "/" + filename) };
            }
        }
        return best;
    }
    static async Task<HttpResponseMessage> Get(Uri url, bool download, CancellationToken token)
    {
        for (int i = 0; i < 5; i++) {
            using (var request = new HttpRequestMessage(HttpMethod.Get, url)) {
                request.Headers.UserAgent.ParseAdd("Aquarium-Windows/" + Current);
                var response = await Client.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, token).ConfigureAwait(false);
                if (response.IsSuccessStatusCode) return response;
                using (response) {
                    var target = response.Headers.Location;
                    if (!download || (int)response.StatusCode < 300 || (int)response.StatusCode >= 400 || target == null)
                        response.EnsureSuccessStatusCode();
                    url = new Uri(url, target);
                    if (url.Scheme != "https" || !url.IsDefaultPort || url.UserInfo.Length != 0 ||
                        (url.Host != "release-assets.githubusercontent.com" && url.Host != "objects.githubusercontent.com"))
                        throw new InvalidDataException();
                }
            }
        }
        throw new HttpRequestException("Too many redirects.");
    }
    internal static async Task<Package> Check(CancellationToken token)
    {
        ServicePointManager.SecurityProtocol |= SecurityProtocolType.Tls12;
        using (var response = await Get(new Uri("https://api.github.com/repos/" + Repo + "/releases?per_page=30"), false, token).ConfigureAwait(false))
        using (var input = await response.Content.ReadAsStreamAsync().ConfigureAwait(false))
        using (var json = new MemoryStream()) {
            await Copy(input, json, 4L*1024*1024, null, token).ConfigureAwait(false);
            json.Position = 0;
            var releases = (Release[])new DataContractJsonSerializer(typeof(Release[])).ReadObject(json);
            return Select(releases, Assembly.GetExecutingAssembly().GetName().Version);
        }
    }
    internal static async Task<long> Copy(Stream input, Stream output, long limit, IProgress<int> progress, CancellationToken token)
    {
        byte[] buffer = new byte[65536];
        long total = 0;
        int read, previous = -1;
        while ((read = await input.ReadAsync(buffer, 0, buffer.Length, token).ConfigureAwait(false)) > 0) {
            total += read;
            if (total > limit) throw new InvalidDataException();
            await output.WriteAsync(buffer, 0, read, token).ConfigureAwait(false);
            int percent = (int)(100*total/limit);
            if (progress != null && percent != previous) { progress.Report(percent); previous = percent; }
        }
        return total;
    }
    internal static void Verify(Stream file, Package package)
    {
        if (file.Length != package.Size) throw new InvalidDataException();
        using (var sha = SHA256.Create()) {
            string hash = BitConverter.ToString(sha.ComputeHash(file)).Replace("-", "");
            if (!String.Equals(hash, package.Hash, StringComparison.OrdinalIgnoreCase)) throw new InvalidDataException();
        }
    }
    internal static async Task Install(Package package, bool settings, IProgress<int> progress, CancellationToken token)
    {
        var folder = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "Barracuda Bits", "Aquarium", "Updates");
        Directory.CreateDirectory(folder);
        foreach (var old in Directory.GetFiles(folder, "Aquarium-*.exe")) {
            if (File.GetLastWriteTimeUtc(old) < DateTime.UtcNow.AddDays(-1)) TryDelete(old);
        }
        string path = Path.Combine(folder, "Aquarium-" + Guid.NewGuid().ToString("N") + ".exe");
        bool started = false;
        try {
            using (var response = await Get(package.Url, true, token).ConfigureAwait(false))
            using (var source = await response.Content.ReadAsStreamAsync().ConfigureAwait(false))
            using (var output = new FileStream(path, FileMode.CreateNew, FileAccess.Write, FileShare.None)) {
                if (await Copy(source, output, package.Size, progress, token).ConfigureAwait(false) != package.Size)
                    throw new InvalidDataException();
            }
            StartVerified(path, package, settings, token);
            started = true;
        } finally { if (!started) TryDelete(path); }
    }
    internal static void StartVerified(string path, Package package, bool settings, CancellationToken token)
    {
        using (var file = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read)) {
            Verify(file, package);
            token.ThrowIfCancellationRequested();
            using (Process.Start(new ProcessStartInfo(path, "/SP- /SILENT /NORESTART /NORESTARTAPPLICATIONS /AQUARIUMUPDATE=" +
                (settings ? "settings" : "desktop")) { UseShellExecute = true, WorkingDirectory = Path.GetDirectoryName(path) })) {}
        }
    }
    static void TryDelete(string path)
    {
        try { File.Delete(path); } catch (IOException) {} catch (UnauthorizedAccessException) {}
    }
}
