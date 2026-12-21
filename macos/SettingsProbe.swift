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
func press(_ names: [String], attempts: Int) -> Bool {
    for _ in 0..<attempts {
        for node in elements(app) where labels(node).contains(where: { value in names.contains(where: { value.caseInsensitiveCompare($0) == .orderedSame }) }) {
            if AXUIElementPerformAction(node,kAXPressAction as CFString) == .success {
                print("Pressed \(labels(node))")
                Thread.sleep(forTimeInterval: 1.0)
                return true
            }
        }
        Thread.sleep(forTimeInterval: 0.6)
    }
    return false
}
_ = press(["Screen Saver…","Screen Saver...","Screen Saver"],attempts:2)
_ = press(["Custom"],attempts:2)
_ = press(["Other","Show All"],attempts:2)
guard press(["Reef","Barracuda Bits Reef"],attempts:8),
      press(["Preview"],attempts:5) else {
    print(elements(app).flatMap(labels).prefix(350).joined(separator:" | "))
    fail("Could not select the installed reef and press Preview in System Settings")
}
