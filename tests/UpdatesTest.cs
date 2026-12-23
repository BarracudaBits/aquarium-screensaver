using System;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Security.Cryptography;
using System.Threading;

class UpdatesTest
{
    static void Assert(bool value) { if (!value) throw new Exception("Unexpected update result"); }
    static void ExpectInvalid(Action action) {
        try { action(); } catch (InvalidDataException) { return; }
        throw new Exception("Invalid update was accepted");
    }
    static int Main(string[] args)
    {
        // The test executable doubles as a harmless stand-in for the installer.
        string self = Assembly.GetExecutingAssembly().Location;
        if (args.Contains("/SP-")) {
            File.WriteAllText(self + ".receipt", String.Join(" ",args));
            return 0;
        }
        if (args.Contains("--online")) {
            using (var timeout = new CancellationTokenSource(25000)) {
                var pkg = Updates.Check(timeout.Token).GetAwaiter().GetResult();
                Console.WriteLine(pkg == null ? "Checked GitHub: no newer Windows installer." : pkg.Url.ToString());
            }
            return 0;
        }
        string hash;
        using (var sha=SHA256.Create()) using (var exe=File.OpenRead(self))
            hash=BitConverter.ToString(sha.ComputeHash(exe)).Replace("-","");
        var asset=new Updates.Asset { name="BarracudaBitsAquarium-Setup-1.10.0-x64.exe", state="uploaded",
            size=new FileInfo(self).Length, digest="sha256:"+hash };
        var release=new Updates.Release { tag_name="v1.10.0", assets=new[]{asset} };
        var current=new Version(1,2,0);
        Assert(Updates.Select(new[]{release},new Version(1,10,0))==null);
        release.prerelease=true; Assert(Updates.Select(new[]{release},current)==null);
        release.prerelease=false; release.draft=true; Assert(Updates.Select(new[]{release},current)==null);
        release.draft=false; asset.name="linux.deb"; Assert(Updates.Select(new[]{release},current)==null);
        asset.name="BarracudaBitsAquarium-Setup-1.10.0-x64.exe"; asset.digest=null;
        ExpectInvalid(()=>Updates.Select(new[]{release},current));
        asset.digest="sha256:"+hash;
        asset.label="Windows installer (x64) - build 2";
        Assert(Updates.Select(new[]{release},new Version(1,10,0,1)).Version.Revision==2);
        Assert(Updates.Select(new[]{release},new Version(1,10,0,2))==null);
        Assert(Updates.Select(new[]{release},new Version(1,10,0,3))==null);
        var package=Updates.Select(new[]{release},current);
        Assert(package.Url.AbsoluteUri=="https://github.com/BarracudaBits/aquarium-screensaver/releases/download/v1.10.0/BarracudaBitsAquarium-Setup-1.10.0-x64.exe");
        using (var data=new MemoryStream(new byte[8])) using (var dest=new MemoryStream())
            ExpectInvalid(()=>Updates.Copy(data,dest,7,null,CancellationToken.None).GetAwaiter().GetResult());
        string folder=Path.Combine(Path.GetTempPath(),"Aquarium-test-"+Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(folder);
        string test=Path.Combine(folder,"Setup.exe"), receipt=test+".receipt";
        try {
            File.Copy(self,test);
            package.Hash=new string('0',64);
            ExpectInvalid(()=>Updates.StartVerified(test,package,false,CancellationToken.None));
            package.Hash=hash;package.Size++;
            ExpectInvalid(()=>Updates.StartVerified(test,package,false,CancellationToken.None));
            package.Size--;
            try { Updates.StartVerified(test,package,false,new CancellationToken(true)); throw new Exception("Cancelled update launched"); }
            catch(OperationCanceledException) {}
            Assert(!File.Exists(receipt));
            foreach (bool settings in new[]{false,true}) {
                Updates.StartVerified(test,package,settings,CancellationToken.None);
                string expected="/SP- /SILENT /NORESTART /NORESTARTAPPLICATIONS /AQUARIUMUPDATE="+(settings?"settings":"desktop");
                Assert(SpinWait.SpinUntil(()=>File.Exists(receipt)&&new FileInfo(receipt).Length==expected.Length,5000));
                Assert(File.ReadAllText(receipt)==expected);
                File.Delete(receipt);
            }
        } finally {
            for(int i=0;i<20 && File.Exists(test);i++) {
                try { File.Delete(test); } catch(IOException) { Thread.Sleep(50); }
            }
            if(File.Exists(receipt))File.Delete(receipt);
            Directory.Delete(folder);
        }
        Console.WriteLine("Passed version selection, integrity, cancellation and both installer handoffs.");
        return 0;
    }
}
