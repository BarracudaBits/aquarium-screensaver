#import <ScreenSaver/ScreenSaver.h>
#define BBReefResources BBPreviewResources
#import "Reef.h"

@interface BBReefSaver : ScreenSaverView
@property(nonatomic,strong) WKWebView *reef;
@end

@implementation BBReefSaver
- (void)startAnimation {
    [super startAnimation];
    if (!self.reef) {
        self.reef = reefView([NSBundle bundleForClass:self.class], self.bounds, YES);
        [self addSubview:self.reef];
    }
}
- (void)stopAnimation {
    [self.reef stopLoading];
    [self.reef removeFromSuperview];
    self.reef = nil;
    [super stopAnimation];
}
@end
