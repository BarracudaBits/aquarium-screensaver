#import <Cocoa/Cocoa.h>
#import <WebKit/WebKit.h>

// Give the offline web app a single origin for its CSP and relative resources.
@interface BBReefResources : NSObject <WKURLSchemeHandler>
@property(nonatomic,copy) NSURL *root;
@end
@implementation BBReefResources
- (void)webView:(WKWebView *)webView startURLSchemeTask:(id<WKURLSchemeTask>)task {
    NSURL *url = task.request.URL;
    NSURL *asset = [[self.root URLByAppendingPathComponent:url.path] URLByStandardizingPath];
    NSDictionary *types = @{@"html":@"text/html", @"js":@"text/javascript", @"css":@"text/css",
                            @"svg":@"image/svg+xml", @"ttf":@"font/ttf", @"webp":@"image/webp"};
    NSString *type = types[asset.pathExtension];
    NSData *data = nil;
    if ([url.host isEqual:@"aquarium"] && type && [asset.path hasPrefix:[self.root.path stringByAppendingString:@"/"]]) {
        data = [NSData dataWithContentsOfURL:asset];
    }
    if (!data) {
        [task didFailWithError:[NSError errorWithDomain:NSURLErrorDomain code:NSURLErrorFileDoesNotExist userInfo:nil]];
        return;
    }
    [task didReceiveResponse:[[NSURLResponse alloc] initWithURL:url MIMEType:type expectedContentLength:data.length textEncodingName:nil]];
    [task didReceiveData:data];
    [task didFinish];
}
- (void)webView:(WKWebView *)webView stopURLSchemeTask:(id<WKURLSchemeTask>)task {}
@end

// Each host owns its web view. The probe uses a temporary store and forces
// the reef at daylight so captures do not depend on the clock or past visits.
static WKWebView *reefView(NSBundle *bundle, NSRect bounds, BOOL preview) {
    WKWebViewConfiguration *config = [WKWebViewConfiguration new];
    config.websiteDataStore = WKWebsiteDataStore.nonPersistentDataStore;
    BBReefResources *resources = [BBReefResources new];
    resources.root = [[bundle.resourceURL URLByAppendingPathComponent:@"web"] URLByStandardizingPath];
    [config setURLSchemeHandler:resources forURLScheme:@"bbreef"];
    NSString *diagnostics = @"window.reefErrors=[];addEventListener('error',e=>reefErrors.push(e.message||e.target?.src||'resource'),true);addEventListener('unhandledrejection',e=>reefErrors.push(String(e.reason)));";
    [config.userContentController addUserScript:[[WKUserScript alloc] initWithSource:diagnostics injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    NSString *settings = @"try { localStorage.setItem('bb.windows.settings.v1', JSON.stringify({spots:[0],light:1,panView:false,mute:true})); } catch(e) {}";
    [config.userContentController addUserScript:[[WKUserScript alloc] initWithSource:settings injectionTime:WKUserScriptInjectionTimeAtDocumentStart forMainFrameOnly:YES]];
    WKWebView *web = [[WKWebView alloc] initWithFrame:bounds configuration:config];
    web.autoresizingMask = NSViewWidthSizable | NSViewHeightSizable;
    NSURLComponents *url = [NSURLComponents componentsWithString:@"bbreef://aquarium/index.html"];
    url.query = preview ? @"mode=preview&lang=en" : @"mode=desktop&lang=en";
    [web loadRequest:[NSURLRequest requestWithURL:url.URL]];
    return web;
}
