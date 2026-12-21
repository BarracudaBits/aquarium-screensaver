#import <ScreenSaver/ScreenSaver.h>
#define BBReefResources BBPreviewResources
#import "Reef.h"
#ifdef BB_SETTINGS_PROBE
#import <os/log.h>
#endif

@interface BBReefSaver : ScreenSaverView
@property(nonatomic,strong) WKWebView *reef;
#ifdef BB_SETTINGS_PROBE
@property(nonatomic,copy) NSString *previousFrame;
- (void)probeSystemFrame;
#endif
@end

@implementation BBReefSaver
- (void)startAnimation {
    [super startAnimation];
    if (!self.reef) {
        self.reef = reefView([NSBundle bundleForClass:self.class], self.bounds, YES);
        [self addSubview:self.reef];
#ifdef BB_SETTINGS_PROBE
        [self performSelector:@selector(probeSystemFrame) withObject:nil afterDelay:1];
#endif
    }
}
- (void)stopAnimation {
#ifdef BB_SETTINGS_PROBE
    [NSObject cancelPreviousPerformRequestsWithTarget:self];
    self.previousFrame=nil;
#endif
    [self.reef stopLoading];
    [self.reef removeFromSuperview];
    self.reef = nil;
    [super stopAnimation];
}
#ifdef BB_SETTINGS_PROBE
- (void)probeSystemFrame {
    WKWebView *current=self.reef;
    [current evaluateJavaScript:@"(()=>{const c=document.querySelector('#tank[open] .water');if(!c||document.querySelector('.where span')?.textContent!=='Coral reef')return '';const t=document.createElement('canvas');t.width=80;t.height=50;const g=t.getContext('2d');g.drawImage(c,0,0,80,50);const d=g.getImageData(0,0,80,50).data;let h=0,colors=new Set;for(let i=0;i<d.length;i+=4){let v=d[i]*65536+d[i+1]*256+d[i+2];colors.add(v);h=(Math.imul(h,31)+v)|0}return colors.size>40?String(h):''})()"
           completionHandler:^(id hash,NSError *error){
        if(current!=self.reef)return;
        if([hash isKindOfClass:NSString.class] && [hash length]){
            if(self.previousFrame && ![self.previousFrame isEqual:hash]){
                os_log(OS_LOG_DEFAULT,"BBReef moving. Host: %{public}@ thumbnail: %d width: %.0f",NSProcessInfo.processInfo.processName,self.isPreview,self.bounds.size.width);
                return;
            }
            self.previousFrame=hash;
        }
        [self performSelector:@selector(probeSystemFrame) withObject:nil afterDelay:1];
    }];
}
#endif
@end
