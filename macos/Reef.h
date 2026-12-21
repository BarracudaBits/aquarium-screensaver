#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

// Each host owns its web view. The probe uses a temporary store and forces
// the reef at daylight so captures do not depend on the clock or past visits.
static WKWebView *reefView(NSBundle *bundle, NSRect bounds, BOOL preview) {
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    config.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    NSString *settings = @"try { localStorage.setItem('bb.windows.settings.v1', JSON.stringify({spots:[0],light:1,panView:false,mute:true})); } catch(e) {}";
    [config.userContentController addUserScript:[[WKUserScript alloc] initWithSource:settings injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    WKWebView *web = [[WKWebView alloc] initWithFrame:bounds configuration:config];
    web.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    NSURL *file = [bundle URLForResource:@"index" withExtension:@"html" subdirectory:@"web"];
    NSCAssert(file, @"Missing bundled reef");
    NSURLComponents *url = [NSURLComponents componentsWithURL:file resolvingAgainstBaseURL:NO];
    url.query = preview ? @"mode=preview&lang=en" : @"mode=desktop&lang=en";
    [web loadFileURL:url.URL allowingReadAccessToURL:file.URLByDeletingLastPathComponent];
    return web;
}
