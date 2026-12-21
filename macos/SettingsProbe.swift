import AppKit
import ApplicationServices

func fail(_ reason: String) -> Never {
    FileHandle.standardError.write(Data((reason + "\n").utf8))
    exit(1)
}
guard let settings = NSRunningApplication.runningApplications(withBundleIdentifier: "com.apple.systempreferences").first else {
    fail("System Settings is not running")
}
guard AXIsProcessTrusted() else {
    fail("System Settings opened; the runner did not grant Accessibility for inspecting and pressing its Preview control")
}
let app = AXUIElementCreateApplication(settings.processIdentifier)
func attribute(_ element: AXUIElement, _ key: String) -> CFTypeRef? {
    var value: CFTypeRef?
    guard AXUIElementCopyAttributeValue(element,key as CFString,&value) == .success else { return nil }
    return value
}
func elements(_ node: AXUIElement, depth: Int = 0) -> [AXUIElement] {
    guard depth < 22 else { return [] }
    let children = attribute(node,kAXChildrenAttribute) as? [AXUIElement] ?? []
    return [node] + children.flatMap { elements($0, depth: depth+1) }
}
func labels(_ node: AXUIElement) -> [String] {
    [kAXTitleAttribute,kAXDescriptionAttribute,kAXValueAttribute,kAXIdentifierAttribute].compactMap { attribute(node,$0) as? String }
}
func point(_ node: AXUIElement) -> CGPoint? {
    guard let pos=attribute(node,kAXPositionAttribute), let size=attribute(node,kAXSizeAttribute),
          CFGetTypeID(pos)==AXValueGetTypeID(),CFGetTypeID(size)==AXValueGetTypeID() else { return nil }
    var xy=CGPoint.zero
    var wh=CGSize.zero
    guard AXValueGetValue(pos as! AXValue,.cgPoint,&xy), AXValueGetValue(size as! AXValue,.cgSize,&wh),
          wh.width>0,wh.height>0 else { return nil }
    return CGPoint(x:xy.x+wh.width/2,y:xy.y+wh.height/2)
}
func mouse(_ kind: CGEventType, at location: CGPoint) {
    CGEvent(mouseEventSource:nil,mouseType:kind,mouseCursorPosition:location,mouseButton:.left)?.post(tap:.cghidEventTap)
}
func press(_ names: [String], attempts: Int) -> Bool {
    for _ in 0..<attempts {
        for node in elements(app) where labels(node).contains(where: { value in names.contains(where: { value.caseInsensitiveCompare($0) == .orderedSame }) }) {
            let description=labels(node)
            let result=AXUIElementPerformAction(node,kAXPressAction as CFString)
            if result == .success {
                print("Pressed \(description)")
                Thread.sleep(forTimeInterval: 1.0)
                return true
            }
            if let center=point(node), CGDisplayBounds(CGMainDisplayID()).contains(center) {
                mouse(.mouseMoved,at:center);mouse(.leftMouseDown,at:center);mouse(.leftMouseUp,at:center)
                print("Clicked \(description) at \(center)")
                Thread.sleep(forTimeInterval:1.0)
                return true
            }
        }
        Thread.sleep(forTimeInterval: 0.6)
    }
    return false
}
guard press(["Screen Saver…","Screen Saver...","Screen Saver"],attempts:18) else { fail("Screen Saver control unavailable") }
_ = press(["Custom"],attempts:5)
func scrollChooser(to fraction: Double) {
    let nodes=elements(app)
    let container=nodes.first { (attribute($0,kAXRoleAttribute) as? String)=="AXSheet" }
    let scrollbars=elements(container ?? app).filter {
        (attribute($0,kAXRoleAttribute) as? String)=="AXScrollBar" &&
        (attribute($0,kAXOrientationAttribute) as? String)=="AXVerticalOrientation"
    }
    for bar in scrollbars { _=AXUIElementSetAttributeValue(bar,kAXValueAttribute as CFString,NSNumber(value:fraction)) }
    // Lazy thumbnail grids expose their tiles only when scrolled into view.
    if let area=container ?? (attribute(app,kAXFocusedWindowAttribute) as! AXUIElement?),
       let center=point(area) {
        mouse(.mouseMoved,at:CGPoint(x:center.x+70,y:center.y+100))
        for _ in 0..<8 {
            CGEvent(scrollWheelEvent2Source:nil,units:.line,wheelCount:1,wheel1:fraction==1 ? -15 : 15,wheel2:0,wheel3:0)?.post(tap:.cghidEventTap)
            Thread.sleep(forTimeInterval:0.1)
        }
    }
    Thread.sleep(forTimeInterval:1)
}
scrollChooser(to:1)
_ = press(["Show All: Other"],attempts:2)
scrollChooser(to:1)
func moveToPreview() {
    for node in elements(app) where labels(node).contains(where: { $0.contains("SelectedScreenSaver") || $0 == "Barracuda Bits Reef" || $0 == "Reef" }) {
        if let center=point(node), center.y<400 { mouse(.mouseMoved,at:center);Thread.sleep(forTimeInterval:0.5);return }
    }
}
func dumpControls() {
    print(elements(app).flatMap(labels).filter{ !$0.isEmpty }.prefix(650).joined(separator:" | "))
}
guard press(["Reef","Barracuda Bits Reef","Reef;","Barracuda Bits Reef;"],attempts:8) else { dumpControls();fail("Installed reef unavailable in chooser") }
scrollChooser(to:0)
moveToPreview()
guard press(["Preview","Preview Screen Saver"],attempts:6) else { dumpControls();fail("Preview control unavailable for the selected reef") }
