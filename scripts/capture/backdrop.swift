// A plain, borderless window at a rect in Cocoa's global coordinates, below pop-ups and above ordinary windows and
// the Dock, that never takes focus or clicks. It is one colour (hex), or a picture drawn to fill it when the fifth
// argument is a file (backdrop.py's, twice the rect's size for a 2× display). Runs until killed.
import AppKit
let a = CommandLine.arguments
let rect = NSRect(x: Double(a[1])!, y: Double(a[2])!, width: Double(a[3])!, height: Double(a[4])!)
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let w = NSWindow(contentRect: rect, styleMask: [.borderless], backing: .buffered, defer: false)
if let image = NSImage(contentsOfFile: a[5]) {
  let view = NSImageView(frame: NSRect(origin: .zero, size: rect.size))
  view.image = image
  view.imageScaling = .scaleAxesIndependently
  w.contentView = view
} else {
  let hex = UInt32(a[5], radix: 16)!
  w.backgroundColor = NSColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: 1)
}
w.isOpaque = true
w.hasShadow = false
w.ignoresMouseEvents = true
w.level = NSWindow.Level(rawValue: 24)
w.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
w.setFrame(rect, display: true)
w.orderFrontRegardless()
app.run()
