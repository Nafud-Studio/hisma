// Draws tools/icon.html at each size and saves it in extension/icons. Needs a Mac.
//   node tools/serve.mjs          in one terminal
//   swift tools/make-icons.swift  in another, from the project folder
import AppKit
import WebKit

/// Leaves out the blocks of a PNG that only describe it (EXIF, text, time), so the file carries the picture alone.
func withoutMetadata(_ png: Data) -> Data {
  let bytes = [UInt8](png)
  var out = Array(bytes[0..<8])
  var i = 8
  while i + 12 <= bytes.count {
    let length = Int(bytes[i]) << 24 | Int(bytes[i + 1]) << 16 | Int(bytes[i + 2]) << 8 | Int(bytes[i + 3])
    let kind = String(bytes: bytes[(i + 4)..<(i + 8)], encoding: .ascii) ?? ""
    let end = i + 12 + length
    if !["eXIf", "tEXt", "iTXt", "zTXt", "tIME"].contains(kind) { out += bytes[i..<end] }
    i = end
  }
  return Data(out)
}

final class Maker: NSObject, WKNavigationDelegate {
  var sizes = [16, 32, 48, 128]
  var view: WKWebView!

  func next() {
    guard let size = sizes.first else { exit(0) }
    view = WKWebView(frame: NSRect(x: 0, y: 0, width: size, height: size))
    view.setValue(false, forKey: "drawsBackground")
    view.navigationDelegate = self
    view.load(URLRequest(url: URL(string: "http://localhost:4188/tools/icon.html")!))
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + 0.5) {
      let size = self.sizes.removeFirst()
      let setup = WKSnapshotConfiguration()
      setup.snapshotWidth = NSNumber(value: Double(size) / Double(NSScreen.main?.backingScaleFactor ?? 1))
      webView.takeSnapshot(with: setup) { image, error in
        guard let data = image?.tiffRepresentation, let bitmap = NSBitmapImageRep(data: data) else { fatalError("\(error!)") }
        bitmap.size = NSSize(width: bitmap.pixelsWide, height: bitmap.pixelsHigh)
        let png = bitmap.representation(using: .png, properties: [:])!
        try! withoutMetadata(png).write(to: URL(fileURLWithPath: "extension/icons/icon-\(size).png"))
        print("icon-\(size).png", bitmap.pixelsWide, "x", bitmap.pixelsHigh)
        self.next()
      }
    }
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let maker = Maker()
maker.next()
app.run()
