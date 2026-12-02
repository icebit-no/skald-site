// Lists on-screen windows whose owner's name contains the argument: id, layer, bounds (top-left global, points).
import CoreGraphics
import Foundation
let want = CommandLine.arguments[1]
let list = CGWindowListCopyWindowInfo([.optionOnScreenOnly], kCGNullWindowID) as! [[String: Any]]
for w in list {
  let owner = w[kCGWindowOwnerName as String] as? String ?? ""
  guard owner.contains(want) else { continue }
  let b = w[kCGWindowBounds as String] as! [String: Any]
  print(w[kCGWindowNumber as String]!, w[kCGWindowLayer as String]!, owner, b["X"]!, b["Y"]!, b["Width"]!, b["Height"]!)
}
