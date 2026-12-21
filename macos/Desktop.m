#import <ScreenSaver/ScreenSaver.h>
#import "Reef.h"
#import <stdlib.h>

// Sample actual pixels from the displayed water canvas. Static scenery,
// a blank GPU surface or a working settings sheet alone cannot pass.
static NSString *const sample =
@"(()=>{const c=document.querySelector('#tank[open] .water');"
"if(!c||!document.querySelector('.where span')?.textContent.includes('Coral reef'))return null;"
"const t=document.createElement('canvas');t.width=160;t.height=90;"
"const g=t.getContext('2d');g.drawImage(c,0,0,160,90);const d=g.getImageData(0,0,160,90).data;"
"let colours=new Set,h=0;for(let i=0;i<d.length;i+=4){let v=d[i]*65536+d[i+1]*256+d[i+2];colours.add(v);h=(Math.imul(h,31)+v)|0;}"
"return colours.size>40?String(h):null})()";

@interface ReefDesktop : NSObject <NSApplicationDelegate>
@property(nonatomic,strong) NSWindow *window;
@property(nonatomic,strong) ScreenSaverView *saver;
@property(nonatomic,strong) WKWebView *web;
@property(nonatomic) BOOL preview, testing;
@property(nonatomic) NSInteger generation, polls;
@property(nonatomic,copy) NSString *first;
@end
@implementation ReefDesktop
- (void)applicationDidFinishLaunching:(NSNotification *)note {
    self.preview = [NSProcessInfo.processInfo.arguments containsObject:@"--preview-test"];
    self.testing = self.preview || [NSProcessInfo.processInfo.arguments containsObject:@"--test"];
    NSRect rect = NSMakeRect(0,0,self.preview?360:960,self.preview?220:600);
    self.window = [[NSWindow alloc] initWithContentRect:rect styleMask:NSWindowStyleMaskTitled|NSWindowStyleMaskClosable|NSWindowStyleMaskResizable backing:NSBackingStoreBuffered defer:NO];
    self.window.title = @"Barracuda Bits · Coral reef";
    if (self.preview) {
        NSURL *url = [NSBundle.mainBundle.bundleURL.URLByDeletingLastPathComponent URLByAppendingPathComponent:@"Reef.saver"];
        NSBundle *bundle = [NSBundle bundleWithURL:url];
        NSError *err = nil;
        if (![bundle loadAndReturnError:&err] || ![bundle.principalClass isSubclassOfClass:ScreenSaverView.class]) {
            NSLog(@"Saver load failed: %@",err); exit(1);
        }
        self.saver = [[bundle.principalClass alloc] initWithFrame:rect isPreview:YES];
        self.window.contentView=self.saver;
        [self.saver startAnimation];
        self.web=(WKWebView *)self.saver.subviews.lastObject;
    } else {
        self.web=reefView(NSBundle.mainBundle,rect,NO);
        self.window.contentView=self.web;
    }
    [self.window center]; [self.window makeKeyAndOrderFront:nil];
    [NSApp activateIgnoringOtherApps:YES];
    if(self.testing) [self poll];
}
- (void)poll {
    if (self.polls % 15 == 10) {
        [self.web evaluateJavaScript:@"JSON.stringify({url:location.href,ready:document.readyState,mode:document.body?.className,habitat:document.querySelector('.where')?.textContent,tank:document.querySelector('#tank')?.open,canvas:document.querySelector('.water')?.width,errors:window.reefErrors})"
                  completionHandler:^(id state,NSError *error){ NSLog(@"Renderer state: %@",state ?: error); }];
    }
    if (++self.polls>55) { NSLog(@"Timed out waiting for moving reef in %@",self.web.URL); exit(1); }
    [self.web evaluateJavaScript:sample completionHandler:^(id result,NSError *error) {
        if ([result isKindOfClass:NSString.class]) {
            if (self.first && ![self.first isEqual:result]) { [self capture]; return; }
            self.first=result;
        }
        if(error && self.polls%10==0) NSLog(@"Canvas probe: %@",error);
        [self performSelector:@selector(poll) withObject:nil afterDelay:0.4];
    }];
}
- (void)capture {
    [self.web takeSnapshotWithConfiguration:nil completionHandler:^(NSImage *image,NSError *error){
        if(!image || error){ NSLog(@"Snapshot failed: %@",error);exit(1); }
        NSBitmapImageRep *bitmap=[NSBitmapImageRep imageRepWithData:image.TIFFRepresentation];
        // Verify the visible WKWebView as well as the renderer's backing canvas.
        NSMutableSet *colours=[NSMutableSet new];
        for(NSInteger y=0;y<bitmap.pixelsHigh;y+=8)for(NSInteger x=0;x<bitmap.pixelsWide;x+=8){
            NSColor *c=[[bitmap colorAtX:x y:y] colorUsingColorSpace:NSColorSpace.sRGBColorSpace];
            [colours addObject:@((int)(c.redComponent*15)*256+(int)(c.greenComponent*15)*16+(int)(c.blueComponent*15))];
        }
        NSString *name=[NSString stringWithFormat:@"build/macos/%@-%ld.png",self.preview?@"preview":@"desktop",(long)self.generation];
        if(colours.count<16||![[bitmap representationUsingType:NSBitmapImageFileTypePNG properties:@{}] writeToFile:name atomically:YES]){NSLog(@"Empty snapshot or write failed");exit(1);}
        NSLog(@"Moving coral reef verified: %@",name);
        if(self.preview){
            [self.saver stopAnimation];
            if(self.saver.subviews.count || self.saver.isAnimating){NSLog(@"Preview did not stop");exit(1);}
            self.web=nil;
            if(!self.generation++){
                [self.saver startAnimation];self.web=(WKWebView *)self.saver.subviews.lastObject;
                self.first=nil;self.polls=0;[self poll];return;
            }
        }
        exit(0);
    }];
}
- (BOOL)applicationShouldTerminateAfterLastWindowClosed:(NSApplication *)app {return YES;}
@end
int main(void){
    @autoreleasepool {
        NSApplication *app=[NSApplication sharedApplication];
        [app setActivationPolicy:NSApplicationActivationPolicyRegular];
        ReefDesktop *delegate=[ReefDesktop new];app.delegate=delegate;
        [app run]; (void)delegate.window;
    }
    return 0;
}
