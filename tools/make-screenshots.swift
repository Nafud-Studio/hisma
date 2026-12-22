// Takes the pictures for the README and the store, 1280 × 800, from the test pages. Needs a Mac.
// It uses the Mac's own web view with the real panel beside a test page, not Chrome.
//   node tools/serve.mjs                 in one terminal
//   swift tools/make-screenshots.swift   in another, from the project folder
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

struct Shot { let name: String; let query: String; let step: String }

// Opens the first result and outlines its place on the page.
let pickFirst = "const p = document.getElementById('panel').contentDocument; p.querySelector('button.row').click(); setTimeout(() => p.querySelector('button.place').click(), 300)"
let openReport = "document.getElementById('panel').contentDocument.getElementById('report').click()"

final class Maker: NSObject, WKNavigationDelegate {
  var shots = [
    Shot(name: "panel-ar", query: "page=site-bad&lang=ar&shot", step: pickFirst),
    Shot(name: "panel-en", query: "page=site-bad&lang=en&shot", step: pickFirst),
    Shot(name: "report-ar", query: "page=site-bad&lang=ar&shot", step: openReport),
    Shot(name: "report-en", query: "page=site-bad&lang=en&shot", step: openReport),
  ]
  var view: WKWebView!

  func next() {
    guard let shot = shots.first else { exit(0) }
    // Every frame sees the same clock: 20 December 2026 at 10:00, running from there. The report shows the
    // time it was made, and a real time would hint at where the pictures were taken.
    let clock = WKUserScript(source: """
      (() => {
        const RealDate = Date, shift = new RealDate(2026, 11, 20, 10, 0).getTime() - RealDate.now()
        class ShiftedDate extends RealDate {
          constructor(...args) { args.length ? super(...args) : super(RealDate.now() + shift) }
          static now() { return RealDate.now() + shift }
        }
        globalThis.Date = ShiftedDate
      })()
      """, injectionTime: .atDocumentStart, forMainFrameOnly: false)
    let setup = WKWebViewConfiguration()
    setup.userContentController.addUserScript(clock)
    view = WKWebView(frame: NSRect(x: 0, y: 0, width: 1280, height: 800), configuration: setup)
    view.appearance = NSAppearance(named: .aqua)
    view.navigationDelegate = self
    view.load(URLRequest(url: URL(string: "http://localhost:4188/tests/try.html?\(shot.query)")!))
  }

  func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
    let shot = shots.removeFirst()
    DispatchQueue.main.asyncAfter(deadline: .now() + 2.5) {
      webView.evaluateJavaScript(shot.step) { _, _ in
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
          let setup = WKSnapshotConfiguration()
          setup.snapshotWidth = NSNumber(value: 1280 / Double(NSScreen.main?.backingScaleFactor ?? 1))
          webView.takeSnapshot(with: setup) { image, error in
            guard let picture = image?.cgImage(forProposedRect: nil, context: nil, hints: nil) else { fatalError("\(error!)") }
            // The store takes pictures with no transparency, so draw it onto plain colour first.
            let plain = CGContext(data: nil, width: 1280, height: 800, bitsPerComponent: 8, bytesPerRow: 0,
                                  space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
            plain.draw(picture, in: CGRect(x: 0, y: 0, width: 1280, height: 800))
            let bitmap = NSBitmapImageRep(cgImage: plain.makeImage()!)
            let png = bitmap.representation(using: .png, properties: [:])!
            try! withoutMetadata(png).write(to: URL(fileURLWithPath: "screenshots/\(shot.name).png"))
            print("\(shot.name).png", bitmap.pixelsWide, "x", bitmap.pixelsHigh)
            self.next()
          }
        }
      }
    }
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let maker = Maker()
maker.next()
app.run()
