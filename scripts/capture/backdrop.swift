// A plain, borderless window of one colour at a rect in Cocoa's global coordinates, below pop-ups and
// above ordinary windows and the Dock, that never takes focus or clicks. Runs until killed.
import AppKit
let a = CommandLine.arguments
let rect = NSRect(x: Double(a[1])!, y: Double(a[2])!, width: Double(a[3])!, height: Double(a[4])!)
let hex = UInt32(a[5], radix: 16)!
let app = NSApplication.shared
app.setActivationPolicy(.accessory)
let w = NSWindow(contentRect: rect, styleMask: [.borderless], backing: .buffered, defer: false)
w.backgroundColor = NSColor(srgbRed: CGFloat((hex >> 16) & 255) / 255, green: CGFloat((hex >> 8) & 255) / 255, blue: CGFloat(hex & 255) / 255, alpha: 1)
w.isOpaque = true
w.hasShadow = false
w.ignoresMouseEvents = true
w.level = NSWindow.Level(rawValue: 24)
w.collectionBehavior = [.canJoinAllSpaces, .stationary, .ignoresCycle]
w.setFrame(rect, display: true)
w.orderFrontRegardless()
app.run()
